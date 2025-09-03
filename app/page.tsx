"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import MainMenu from "./components/MainMenu"
import AIGame from "./components/AIGame"
import GameBoard from "./components/GameBoard"
import GameStatus from "./components/GameStatus"
import PlayerInfo from "./components/PlayerInfo"
import { useGameLogic } from "./hooks/useGameLogic"
import { GameMode, Player, GameRoom } from "./types/game"

function GameContent() {
  const searchParams = useSearchParams()
  const [gameMode, setGameMode] = useState<GameMode>('menu')
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null))
  const [currentTurn, setCurrentTurn] = useState<string>("")
  const [winner, setWinner] = useState<string | null>(null)
  const [room, setRoom] = useState<GameRoom | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [winningLine, setWinningLine] = useState<number[] | null>(null)
  const socketRef = useRef<Socket | null>(null)

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")
  const { calculateWinner, getWinningLine } = useGameLogic()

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

        if (current) {
          setCurrentPlayer({
            ...current,
            symbol: data.payload.players[0].uuid === playerUuid ? 'X' : 'O'
          })
        }
        
        if (opp) {
          setOpponent({
            ...opp,
            symbol: data.payload.players[0].uuid === playerUuid ? 'O' : 'X'
          })
        }

        if (data.payload.winner || data.payload.gameBoard?.every((square: string | null) => square !== null)) {
          setGameOver(true)
          if (data.payload.winner) {
            setWinningLine(getWinningLine(data.payload.gameBoard))
          }
        }
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching room data:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
    }
  }

  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setGameMode('multiplayer')
      initializeGame()
    } else {
      setLoading(false)
    }
  }, [gameSessionUuid, playerUuid, initializeGame])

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
          setGameOver(true)
          setWinningLine(getWinningLine(gameBoard))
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
  }, [gameSessionUuid, playerUuid, gameMode, calculateWinner, getWinningLine, initializeGame, opponent])

  const handleClick = (i: number) => {
    if (calculateWinner(board) || board[i] || gameOver || currentTurn !== playerUuid || !socketRef.current?.connected) {
      return
    }

    const symbol = room?.players[0].uuid === playerUuid ? "X" : "O"
    const newBoard = [...board]
    newBoard[i] = symbol
    const newCurrentTurn = opponent?.uuid || ""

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
      setWinningLine(getWinningLine(newBoard))

      if (winnerPlayer) {
        sendWinnerData(winnerPlayer.uuid)
      }

      socketRef.current?.emit("game-won", { gameSessionUuid, winner: gameWinner })
    } else if (newBoard.every((square: string | null) => square !== null)) {
      setGameOver(true)
      socketRef.current?.emit("game-won", { gameSessionUuid, winner: null })
    }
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

  const getGameStatus = () => {
    if (!room || !currentPlayer || !opponent) return "Loading..."
    
    const gameWinner = calculateWinner(board)
    const isDraw = !gameWinner && board.every((square) => square !== null)
    const isMyTurn = currentTurn === playerUuid

    if (gameWinner) {
      const winnerPlayer = gameWinner === "X" ? room.players[0] : room.players[1]
      return `🎉 ${winnerPlayer.name} Wins!`
    }
    if (isDraw) return "🤝 Game Draw!"
    if (isMyTurn) return "🎯 Your Turn!"
    
    const currentPlayerName = room.players.find((p: Player) => p.uuid === currentTurn)?.name
    return `⏳ Waiting for ${currentPlayerName}...`
  }

  if (gameMode === 'menu') {
    return <MainMenu onModeSelect={setGameMode} />
  }

  if (gameMode === 'ai') {
    return <AIGame onBackToMenu={() => setGameMode('menu')} />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-xl mb-2 text-white">Loading game...</div>
          <div className={`text-sm px-3 py-1 rounded-full inline-block ${
            connectionStatus.includes("Connected")
              ? "bg-green-100 text-green-800"
              : connectionStatus.includes("Error") || connectionStatus.includes("Disconnected")
                ? "bg-red-100 text-red-800"
                : "bg-yellow-100 text-yellow-800"
          }`}>
            {connectionStatus}
          </div>
        </div>
      </div>
    )
  }

  if (!room || !currentPlayer || !opponent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-xl text-red-400">Error: Could not load game data</div>
      </div>
    )
  }

  const gameWinner = calculateWinner(board)
  const isDraw = !gameWinner && board.every((square) => square !== null)
  const isMyTurn = currentTurn === playerUuid

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-4">🎮 Multiplayer Tic-Tac-Toe</h1>
          
          <div className={`text-sm px-3 py-1 rounded-full inline-block ${
            connectionStatus.includes("Connected")
              ? "bg-green-100 text-green-800"
              : connectionStatus.includes("Error") || connectionStatus.includes("Disconnected")
                ? "bg-red-100 text-red-800"
                : "bg-yellow-100 text-yellow-800"
          }`}>
            {connectionStatus}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <PlayerInfo 
            player={currentPlayer} 
            isCurrentTurn={isMyTurn && !gameOver} 
            isYou={true}
          />
          
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">VS</div>
              <div className="text-white/60 text-sm">Room: {gameSessionUuid?.slice(-6)}</div>
            </div>
          </div>
          
          <PlayerInfo 
            player={opponent} 
            isCurrentTurn={!isMyTurn && !gameOver}
          />
        </div>

        <GameStatus 
          status={getGameStatus()}
          winner={gameWinner}
          isDraw={isDraw}
          isMyTurn={isMyTurn}
        />

        <div className="flex justify-center mb-8">
          <GameBoard
            board={board}
            onCellClick={handleClick}
            disabled={!isMyTurn || gameOver}
            winningLine={winningLine}
          />
        </div>

        {gameOver && (
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-lg inline-block border border-white/20">
              <div className="text-xl font-semibold mb-4 text-white">
                {winner ? (
                  <span className="text-green-400">
                    🎉 {room.players.find((p: Player) => (winner === "X" ? p === room.players[0] : p === room.players[1]))?.name} Wins!
                  </span>
                ) : (
                  <span className="text-yellow-400">🤝 It&apos;s a Draw!</span>
                )}
              </div>
              <button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105"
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
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-xl text-white">Loading game...</div>
        </div>
      </div>
    }>
      <GameContent />
    </Suspense>
  )
}