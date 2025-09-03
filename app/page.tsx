"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import GameBoard from "./components/GameBoard"
import PlayerCard from "./components/PlayerCard"
import GameStatus from "./components/GameStatus"
import MainMenu from "./components/MainMenu"
import ConnectionStatus from "./components/ConnectionStatus"
import { useGameLogic } from "./hooks/useGameLogic"
import { Player, Room, GameMode } from "./types/game"

function GameComponent() {
  const searchParams = useSearchParams()
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null))
  const [currentTurn, setCurrentTurn] = useState<string>("")
  const [winner, setWinner] = useState<string | null>(null)
  const [room, setRoom] = useState<Room | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [gameMode, setGameMode] = useState<GameMode>('menu')
  const [winningLine, setWinningLine] = useState<number[] | null>(null)
  const [playerScores, setPlayerScores] = useState<{[key: string]: number}>({})
  const socketRef = useRef<Socket | null>(null)

  const { calculateWinner, getWinningLine, isDraw, getBestMove } = useGameLogic()

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")

  // Initialize multiplayer game
  useEffect(() => {
    if (gameSessionUuid && playerUuid && gameMode === 'menu') {
      setGameMode('multiplayer')
      initializeGame()
    }
  }, [gameSessionUuid, playerUuid])

  // WebSocket connection for multiplayer
  useEffect(() => {
    if (gameSessionUuid && playerUuid && gameMode === 'multiplayer') {
      const socket = io({
        path: "/api/socket",
      })
      socketRef.current = socket

      socket.on("connect", () => {
        setConnectionStatus("Connected")
        socket.emit("join-game", { gameSessionUuid, playerUuid })
      })

      socket.on("player-joined", ({ playerUuid: joinedPlayerUuid }) => {
        console.log(`Player joined: ${joinedPlayerUuid}`)
        if (!opponent) {
          initializeGame()
        }
      })

      socket.on("move-made", ({ playerUuid: movePlayer, position, gameBoard, currentTurn }) => {
        setBoard(gameBoard)
        setCurrentTurn(currentTurn)
        const calculatedWinner = calculateWinner(gameBoard)
        if (calculatedWinner) {
          setWinner(calculatedWinner)
          setWinningLine(getWinningLine(gameBoard))
          setGameOver(true)
          updatePlayerScore(calculatedWinner)
        } else if (gameBoard.every((square: string | null) => square !== null)) {
          setGameOver(true)
        }
      })

      socket.on("game-ended", ({ winner }) => {
        setWinner(winner)
        setWinningLine(winner ? getWinningLine(board) : null)
        setGameOver(true)
        if (winner) updatePlayerScore(winner)
      })

      socket.on("disconnect", () => {
        setConnectionStatus("Disconnected")
      })

      socket.on("connect_error", () => {
        setConnectionStatus("Connection Error")
      })

      return () => {
        socket.disconnect()
        socketRef.current = null
      }
    }
  }, [gameSessionUuid, playerUuid, gameMode])

  const initializeGame = async () => {
    try {
      const response = await fetch(`/api/get-room?gameSessionUuid=${gameSessionUuid}`)
      const data = await response.json()

      if (data.status && data.payload) {
        setRoom(data.payload)
        setBoard(data.payload.gameBoard || Array(9).fill(null))
        setCurrentTurn(data.payload.currentTurn)
        setWinner(data.payload.winner)

        const current = data.payload.players.find((p: Player) => p.uuid === playerUuid)
        const opp = data.payload.players.find((p: Player) => p.uuid !== playerUuid)

        setCurrentPlayer(current || null)
        setOpponent(opp || null)

        if (data.payload.winner || data.payload.gameBoard?.every((square: string | null) => square !== null)) {
          setGameOver(true)
          setWinningLine(data.payload.winner ? getWinningLine(data.payload.gameBoard) : null)
        }
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching room data:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
    }
  }

  const updatePlayerScore = (winnerSymbol: string) => {
    if (gameMode === 'multiplayer' && room) {
      const winnerPlayer = winnerSymbol === "X" ? room.players[0] : room.players[1]
      setPlayerScores(prev => ({
        ...prev,
        [winnerPlayer.uuid]: (prev[winnerPlayer.uuid] || 0) + 1
      }))
    } else if (gameMode === 'ai') {
      const key = winnerSymbol === 'X' ? 'player' : 'ai'
      setPlayerScores(prev => ({
        ...prev,
        [key]: (prev[key] || 0) + 1
      }))
    }
  }

  const handleCellClick = (i: number) => {
    if (gameMode === 'multiplayer') {
      handleMultiplayerMove(i)
    } else if (gameMode === 'ai') {
      handleAIGameMove(i)
    }
  }

  const handleMultiplayerMove = (i: number) => {
    if (calculateWinner(board) || board[i] || gameOver || currentTurn !== playerUuid || !socketRef.current?.connected) {
      return
    }

    const symbol = room!.players[0].uuid === playerUuid ? "X" : "O"
    const newBoard = [...board]
    newBoard[i] = symbol
    const newCurrentTurn = opponent!.uuid

    setBoard(newBoard)
    setCurrentTurn(newCurrentTurn)

    socketRef.current?.emit("make-move", {
      gameSessionUuid,
      playerUuid,
      position: i,
      gameBoard: newBoard,
      currentTurn: newCurrentTurn,
    })

    const gameWinner = calculateWinner(newBoard)
    if (gameWinner) {
      const winnerPlayer = gameWinner === "X" ? room!.players[0] : room!.players[1]
      setWinner(gameWinner)
      setWinningLine(getWinningLine(newBoard))
      setGameOver(true)
      updatePlayerScore(gameWinner)
      sendWinnerData(winnerPlayer.uuid)
      socketRef.current?.emit("game-won", { gameSessionUuid, winner: gameWinner })
    } else if (newBoard.every((square: string | null) => square !== null)) {
      setGameOver(true)
      socketRef.current?.emit("game-won", { gameSessionUuid, winner: null })
    }
  }

  const handleAIGameMove = (i: number) => {
    if (calculateWinner(board) || board[i] || gameOver || currentTurn !== 'player') {
      return
    }

    const newBoard = [...board]
    newBoard[i] = 'X'
    setBoard(newBoard)
    setCurrentTurn('ai')

    const gameWinner = calculateWinner(newBoard)
    if (gameWinner) {
      setWinner(gameWinner)
      setWinningLine(getWinningLine(newBoard))
      setGameOver(true)
      updatePlayerScore(gameWinner)
      return
    }

    if (newBoard.every(square => square !== null)) {
      setGameOver(true)
      return
    }

    // AI move after delay
    setTimeout(() => {
      const aiMove = getBestMove(newBoard)
      const aiBoard = [...newBoard]
      aiBoard[aiMove] = 'O'
      setBoard(aiBoard)
      setCurrentTurn('player')

      const aiWinner = calculateWinner(aiBoard)
      if (aiWinner) {
        setWinner(aiWinner)
        setWinningLine(getWinningLine(aiBoard))
        setGameOver(true)
        updatePlayerScore(aiWinner)
      } else if (aiBoard.every(square => square !== null)) {
        setGameOver(true)
      }
    }, 1000)
  }

  const sendWinnerData = async (winnerUuid: string) => {
    try {
      const response = await fetch("/api/send-winner", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gameSessionUuid,
          winner: winnerUuid,
        }),
      })

      const result = await response.json()
      console.log("Winner data sent:", result)
    } catch (error) {
      console.error("Error sending winner data:", error)
    }
  }

  const startAIGame = () => {
    setGameMode('ai')
    setBoard(Array(9).fill(null))
    setCurrentTurn('player')
    setWinner(null)
    setGameOver(false)
    setWinningLine(null)
    setLoading(false)
    
    // Create mock players for AI mode
    const playerData: Player = {
      uuid: 'player',
      name: 'You',
      profileImage: '/placeholder.svg?height=80&width=80'
    }
    const aiData: Player = {
      uuid: 'ai',
      name: 'AI',
      profileImage: '/placeholder.svg?height=80&width=80'
    }
    
    setCurrentPlayer(playerData)
    setOpponent(aiData)
  }

  const resetGame = () => {
    if (gameMode === 'ai') {
      setBoard(Array(9).fill(null))
      setCurrentTurn('player')
      setWinner(null)
      setGameOver(false)
      setWinningLine(null)
    } else {
      window.location.reload()
    }
  }

  const backToMenu = () => {
    setGameMode('menu')
    setBoard(Array(9).fill(null))
    setCurrentTurn('')
    setWinner(null)
    setGameOver(false)
    setWinningLine(null)
    setRoom(null)
    setCurrentPlayer(null)
    setOpponent(null)
    setLoading(true)
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
    }
  }

  // Show main menu
  if (gameMode === 'menu' && !gameSessionUuid) {
    return (
      <MainMenu 
        onSelectMode={(mode) => {
          if (mode === 'ai') {
            startAIGame()
          } else {
            setGameMode('multiplayer')
          }
        }} 
      />
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-2xl mb-4">Loading game...</div>
          <div className="flex justify-center space-x-2">
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          {gameMode === 'multiplayer' && (
            <div className="text-sm text-gray-300 mt-2">{connectionStatus}</div>
          )}
        </div>
      </div>
    )
  }

  // Error state for multiplayer
  if (gameMode === 'multiplayer' && (!room || !currentPlayer || !opponent)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-2xl text-red-400 mb-4">Error: Could not load game data</div>
          <button
            onClick={backToMenu}
            className="px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/30 transition-all duration-300"
          >
            Back to Menu
          </button>
        </div>
      </div>
    )
  }

  const gameWinner = calculateWinner(board)
  const isGameDraw = isDraw(board)
  const isMyTurn = gameMode === 'ai' ? currentTurn === 'player' : currentTurn === playerUuid

  const getCurrentPlayerName = () => {
    if (gameMode === 'ai') {
      return currentTurn === 'player' ? 'You' : 'AI'
    }
    if (gameMode === 'multiplayer' && room) {
      return room.players.find((p: Player) => p.uuid === currentTurn)?.name || ''
    }
    return ''
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-8">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-2xl">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {gameMode === 'ai' ? 'VS AI' : 'Multiplayer'} Tic-Tac-Toe
            </span>
          </h1>
          
          <button
            onClick={backToMenu}
            className="px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg hover:bg-white/30 transition-all duration-300 text-white text-sm"
          >
            ← Back to Menu
          </button>
        </div>

        {/* Connection Status for multiplayer */}
        {gameMode === 'multiplayer' && (
          <ConnectionStatus status={connectionStatus} gameSessionUuid={gameSessionUuid || undefined} />
        )}

        {/* Players Info */}
        <div className="flex justify-between items-center mb-8 max-w-4xl mx-auto">
          <PlayerCard
            player={gameMode === 'ai' ? currentPlayer! : room!.players[0]}
            symbol="X"
            isCurrentTurn={gameMode === 'ai' ? currentTurn === 'player' : currentTurn === (room!.players[0].uuid)}
            isCurrentPlayer={gameMode === 'ai' ? true : playerUuid === room!.players[0].uuid}
            score={gameMode === 'ai' ? playerScores['player'] || 0 : playerScores[room!.players[0].uuid] || 0}
          />
          
          <div className="text-center px-8">
            <div className="text-4xl font-bold text-white/80 mb-2">VS</div>
            {gameMode === 'multiplayer' && (
              <div className="text-sm text-white/60">Room: {gameSessionUuid?.slice(-6)}</div>
            )}
          </div>
          
          <PlayerCard
            player={gameMode === 'ai' ? opponent! : room!.players[1]}
            symbol="O"
            isCurrentTurn={gameMode === 'ai' ? currentTurn === 'ai' : currentTurn === (room!.players[1].uuid)}
            isCurrentPlayer={gameMode === 'ai' ? false : playerUuid === room!.players[1].uuid}
            score={gameMode === 'ai' ? playerScores['ai'] || 0 : playerScores[room!.players[1].uuid] || 0}
          />
        </div>

        {/* Game Status */}
        <GameStatus
          winner={gameWinner}
          isDraw={isGameDraw}
          isMyTurn={isMyTurn}
          currentPlayerName={getCurrentPlayerName()}
          gameOver={gameOver}
          gameMode={gameMode}
        />

        {/* Game Board */}
        <div className="flex justify-center mb-8">
          <GameBoard
            board={board}
            onCellClick={handleCellClick}
            disabled={gameOver || (gameMode === 'multiplayer' && !socketRef.current?.connected)}
            winningLine={winningLine}
            isMyTurn={isMyTurn}
          />
        </div>

        {/* Game Over Actions */}
        {gameOver && (
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-2xl inline-block">
              <div className="text-2xl font-bold mb-6 text-white">
                {gameWinner ? (
                  <span className="text-green-400">
                    🎉 {gameMode === 'ai' 
                      ? (gameWinner === 'X' ? 'You Win!' : 'AI Wins!') 
                      : `${room!.players.find((p: Player) => (gameWinner === "X" ? p === room!.players[0] : p === room!.players[1]))?.name} Wins!`
                    }
                  </span>
                ) : (
                  <span className="text-yellow-400">🤝 It&apos;s a Draw!</span>
                )}
              </div>
              
              <div className="space-x-4">
                <button
                  onClick={resetGame}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  🔄 Play Again
                </button>
                
                <button
                  onClick={backToMenu}
                  className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  🏠 Main Menu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Game() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-2xl mb-4">Loading...</div>
          <div className="flex justify-center space-x-2">
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    }>
      <GameComponent />
    </Suspense>
  )
}