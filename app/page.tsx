"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import { GameRoom, Player, GameState } from './types/game'
import { useGameLogic } from './hooks/useGameLogic'
import GameBoard from './components/GameBoard'
import PlayerCard from './components/PlayerCard'
import GameStatus from './components/GameStatus'
import MainMenu from './components/MainMenu'
import LoadingSpinner from './components/LoadingSpinner'

function GameContent() {
  const searchParams = useSearchParams()
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null))
  const [currentTurn, setCurrentTurn] = useState<string>("")
  const [winner, setWinner] = useState<string | null>(null)
  const [room, setRoom] = useState<GameRoom | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [gameMode, setGameMode] = useState<'multiplayer' | 'ai' | null>(null)
  const [aiThinking, setAiThinking] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")
  const { calculateWinner, isDraw, getBestMove } = useGameLogic()

  // Initialize game based on URL parameters
  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setGameMode('multiplayer')
      initializeMultiplayerGame()
    } else {
      setLoading(false)
    }
  }, [gameSessionUuid, playerUuid])

  // WebSocket connection for multiplayer
  useEffect(() => {
    if (gameMode === 'multiplayer' && gameSessionUuid && playerUuid) {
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
          initializeMultiplayerGame()
        }
      })

      socket.on("move-made", ({ playerUuid: movePlayer, position, gameBoard, currentTurn }) => {
        setBoard(gameBoard)
        setCurrentTurn(currentTurn)
        const calculatedWinner = calculateWinner(gameBoard)
        if (calculatedWinner) {
          setWinner(calculatedWinner)
          setGameOver(true)
        } else if (gameBoard.every((square: string | null) => square !== null)) {
          setGameOver(true)
        }
      })

      socket.on("game-ended", ({ winner }) => {
        setWinner(winner)
        setGameOver(true)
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
  }, [gameMode, gameSessionUuid, playerUuid])

  const initializeMultiplayerGame = async () => {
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
        }
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching room data:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
    }
  }

  const initializeAIGame = () => {
    setGameMode('ai')
    setBoard(Array(9).fill(null))
    setCurrentTurn('human')
    setWinner(null)
    setGameOver(false)
    setLoading(false)
    
    // Create mock players for AI mode
    const humanPlayer: Player = {
      uuid: 'human',
      name: 'You',
      symbol: 'X',
      score: 0
    }
    
    const aiPlayer: Player = {
      uuid: 'ai',
      name: 'AI',
      symbol: 'O',
      score: 0
    }
    
    setCurrentPlayer(humanPlayer)
    setOpponent(aiPlayer)
  }

  const handleSquareClick = (i: number) => {
    if (gameMode === 'multiplayer') {
      handleMultiplayerMove(i)
    } else if (gameMode === 'ai') {
      handleAIMove(i)
    }
  }

  const handleMultiplayerMove = (i: number) => {
    if (calculateWinner(board) || board[i] || gameOver || currentTurn !== playerUuid || !socketRef.current?.connected) {
      return
    }

    const symbol = room?.players[0].uuid === playerUuid ? "X" : "O"
    const newBoard = [...board]
    newBoard[i] = symbol
    const newCurrentTurn = opponent?.uuid || ''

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
      const winnerPlayer = gameWinner === "X" ? room?.players[0] : room?.players[1]
      setWinner(gameWinner)
      setGameOver(true)
      sendWinnerData(winnerPlayer?.uuid || '')
      socketRef.current?.emit("game-won", { gameSessionUuid, winner: gameWinner })
    } else if (newBoard.every((square: string | null) => square !== null)) {
      setGameOver(true)
      socketRef.current?.emit("game-won", { gameSessionUuid, winner: null })
    }
  }

  const handleAIMove = (i: number) => {
    if (calculateWinner(board) || board[i] || gameOver || currentTurn !== 'human' || aiThinking) {
      return
    }

    const newBoard = [...board]
    newBoard[i] = 'X'
    setBoard(newBoard)
    setCurrentTurn('ai')

    const gameWinner = calculateWinner(newBoard)
    if (gameWinner) {
      setWinner(gameWinner)
      setGameOver(true)
      return
    }

    if (newBoard.every(square => square !== null)) {
      setGameOver(true)
      return
    }

    // AI makes move after delay
    setAiThinking(true)
    setTimeout(() => {
      const aiMove = getBestMove(newBoard)
      const aiBoard = [...newBoard]
      aiBoard[aiMove] = 'O'
      setBoard(aiBoard)
      setCurrentTurn('human')
      setAiThinking(false)

      const aiWinner = calculateWinner(aiBoard)
      if (aiWinner) {
        setWinner(aiWinner)
        setGameOver(true)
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

  const handleModeSelect = (mode: 'multiplayer' | 'ai') => {
    if (mode === 'ai') {
      initializeAIGame()
    }
  }

  const resetGame = () => {
    if (gameMode === 'ai') {
      initializeAIGame()
    } else {
      window.location.reload()
    }
  }

  // Show main menu if no game mode selected
  if (!gameMode) {
    return <MainMenu onSelectMode={handleModeSelect} />
  }

  // Show loading for multiplayer
  if (loading) {
    return <LoadingSpinner message="Loading game..." connectionStatus={connectionStatus} />
  }

  // Error state for multiplayer
  if (gameMode === 'multiplayer' && (!room || !currentPlayer || !opponent)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-xl text-red-300 bg-red-900/20 backdrop-blur-lg rounded-2xl p-8 border border-red-500/30">
          Error: Could not load game data
        </div>
      </div>
    )
  }

  const gameWinner = calculateWinner(board)
  const isDrawGame = isDraw(board)
  const isMyTurn = gameMode === 'multiplayer' ? currentTurn === playerUuid : currentTurn === 'human'
  const currentPlayerName = gameMode === 'multiplayer' 
    ? room?.players.find((p: Player) => p.uuid === currentTurn)?.name
    : currentTurn === 'human' ? 'You' : 'AI'

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-2xl">
            🎮 Tic-Tac-Toe
          </h1>
          <p className="text-xl text-white/80 drop-shadow-lg">
            {gameMode === 'multiplayer' ? 'Online Multiplayer' : 'VS AI'}
          </p>
        </div>

        {/* Game Status */}
        <GameStatus
          winner={gameWinner}
          isDraw={isDrawGame}
          isMyTurn={isMyTurn}
          currentPlayerName={currentPlayerName}
          gameOver={gameOver}
          connectionStatus={gameMode === 'multiplayer' ? connectionStatus : 'Local Game'}
        />

        {/* Players Info */}
        {currentPlayer && opponent && (
          <div className="flex justify-between items-center mb-12 bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
            <PlayerCard
              player={currentPlayer}
              isCurrentTurn={gameMode === 'multiplayer' ? currentTurn === currentPlayer.uuid : currentTurn === 'human'}
              isCurrentUser={gameMode === 'multiplayer' ? playerUuid === currentPlayer.uuid : currentPlayer.uuid === 'human'}
              position="left"
            />

            <div className="text-center">
              <div className="text-4xl font-bold text-white/60 mb-2">VS</div>
              {gameMode === 'multiplayer' && (
                <div className="text-sm text-white/50">
                  Room: {gameSessionUuid?.slice(-6)}
                </div>
              )}
            </div>

            <PlayerCard
              player={opponent}
              isCurrentTurn={gameMode === 'multiplayer' ? currentTurn === opponent.uuid : currentTurn === 'ai'}
              isCurrentUser={false}
              position="right"
            />
          </div>
        )}

        {/* Game Board */}
        <div className="flex justify-center mb-8">
          <GameBoard
            board={board}
            onSquareClick={handleSquareClick}
            disabled={!isMyTurn || gameOver || (gameMode === 'ai' && aiThinking)}
          />
        </div>

        {/* AI Thinking Indicator */}
        {gameMode === 'ai' && aiThinking && (
          <div className="text-center mb-4">
            <div className="text-white/80 animate-pulse">🤖 AI is thinking...</div>
          </div>
        )}

        {/* Game Over Actions */}
        {gameOver && (
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20 inline-block">
              <div className="text-2xl font-semibold mb-6">
                {gameWinner ? (
                  <span className="text-green-300">
                    🎉 {gameMode === 'multiplayer' 
                      ? room?.players.find((p: Player) => (gameWinner === "X" ? p === room.players[0] : p === room.players[1]))?.name
                      : gameWinner === 'X' ? 'You Win!' : 'AI Wins!'
                    }
                  </span>
                ) : (
                  <span className="text-yellow-300">🤝 It&apos;s a Draw!</span>
                )}
              </div>
              <button
                onClick={resetGame}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
              >
                🔄 Play Again
              </button>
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-white text-xl">Loading game...</div>
        </div>
      </div>
    }>
      <GameContent />
    </Suspense>
  )
}