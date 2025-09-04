"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import { Player, GameRoom, WordData, GameMove, GameMode, GameDifficulty } from './types/game'
import { useWordGame } from './hooks/useWordGame'
import GameBoard from './components/GameBoard'
import LetterInput from './components/LetterInput'
import GameStats from './components/GameStats'
import PlayerInfo from './components/PlayerInfo'
import WordHint from './components/WordHint'
import GameMenu from './components/GameMenu'

function GameComponent() {
  const searchParams = useSearchParams()
  const [gameBoard, setGameBoard] = useState<string[]>([])
  const [currentTurn, setCurrentTurn] = useState<string>("")
  const [winner, setWinner] = useState<string | null>(null)
  const [room, setRoom] = useState<GameRoom | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [selectedPosition, setSelectedPosition] = useState<number | null>(null)
  const [currentWord, setCurrentWord] = useState<WordData | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [gameMode, setGameMode] = useState<GameMode | null>(null)
  const [showMenu, setShowMenu] = useState(true)
  const socketRef = useRef<Socket | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")

  const {
    stats,
    getRandomWord,
    createGameBoard,
    validateMove,
    updateStats,
    isWordComplete,
    getAIMove,
    setStats
  } = useWordGame()

  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setShowMenu(false)
      setGameMode('multiplayer')
      initializeGame()
    }
  }, [gameSessionUuid, playerUuid])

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
          initializeGame()
        }
      })

      socket.on("move-made", ({ playerUuid: movePlayer, position, letter, gameBoard: newBoard, currentTurn: newTurn, isCorrect }) => {
        setGameBoard(newBoard)
        setCurrentTurn(newTurn)
        setSelectedPosition(null)
        
        if (isWordComplete(newBoard)) {
          handleWordComplete(newBoard)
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

  useEffect(() => {
    if (gameMode && !gameOver && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimeUp()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [timeLeft, gameMode, gameOver])

  const initializeGame = async () => {
    try {
      if (gameMode === 'multiplayer') {
        const response = await fetch(`/api/get-room?gameSessionUuid=${gameSessionUuid}`)
        const data = await response.json()

        if (data.status && data.payload) {
          setRoom(data.payload)
          
          const current = data.payload.players.find((p: Player) => p.uuid === playerUuid)
          const opp = data.payload.players.find((p: Player) => p.uuid !== playerUuid)

          setCurrentPlayer(current || null)
          setOpponent(opp || null)
          
          if (data.payload.currentWord) {
            setCurrentWord(data.payload.currentWord)
            setGameBoard(data.payload.gameBoard || createGameBoard(data.payload.currentWord.word, data.payload.currentWord.blanks))
          } else {
            startNewRound()
          }
          
          setCurrentTurn(data.payload.currentTurn)
          setWinner(data.payload.winner)
          setGameOver(!!data.payload.winner)
        }
      } else if (gameMode === 'ai') {
        startNewRound()
      }
      
      setLoading(false)
    } catch (error) {
      console.error("Error initializing game:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
    }
  }

  const startNewRound = () => {
    const difficulty = gameMode === 'ai' ? 'medium' : 'medium' // Can be dynamic
    const wordData = getRandomWord(difficulty)
    const board = createGameBoard(wordData.word, wordData.blanks)
    
    setCurrentWord(wordData)
    setGameBoard(board)
    setTimeLeft(60)
    setSelectedPosition(null)
    setShowHint(false)
    
    if (gameMode === 'ai') {
      setCurrentTurn('player')
      setCurrentPlayer({ uuid: 'player', name: 'You', score: stats.score, isReady: true })
      setOpponent({ uuid: 'ai', name: 'AI', score: 0, isReady: true })
    }
  }

  const handleLetterClick = (position: number) => {
    if (gameBoard[position] !== '_' || gameOver) return
    setSelectedPosition(position)
  }

  const handleLetterSubmit = (letter: string) => {
    if (selectedPosition === null || !currentWord || gameOver) return
    
    const isCorrect = validateMove(currentWord.word, selectedPosition, letter)
    const newBoard = [...gameBoard]
    
    if (isCorrect) {
      newBoard[selectedPosition] = letter.toUpperCase()
      updateStats(true, currentWord.difficulty, Math.floor(timeLeft / 10))
    } else {
      updateStats(false, currentWord.difficulty)
    }
    
    setGameBoard(newBoard)
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      const nextTurn = opponent?.uuid || ''
      setCurrentTurn(nextTurn)
      
      socketRef.current.emit("make-move", {
        gameSessionUuid,
        playerUuid,
        position: selectedPosition,
        letter: letter.toUpperCase(),
        gameBoard: newBoard,
        currentTurn: nextTurn,
        isCorrect
      })
    } else if (gameMode === 'ai') {
      setCurrentTurn('ai')
      setTimeout(() => handleAIMove(newBoard), 1500)
    }
    
    setSelectedPosition(null)
    
    if (isWordComplete(newBoard)) {
      handleWordComplete(newBoard)
    }
  }

  const handleAIMove = (board: string[]) => {
    if (!currentWord || gameOver) return
    
    const aiMove = getAIMove(currentWord.word, board)
    if (aiMove) {
      const newBoard = [...board]
      newBoard[aiMove.position] = aiMove.letter
      setGameBoard(newBoard)
      
      if (isWordComplete(newBoard)) {
        handleWordComplete(newBoard)
      } else {
        setCurrentTurn('player')
      }
    }
  }

  const handleWordComplete = (board: string[]) => {
    setGameOver(true)
    const completedWord = board.join('')
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      socketRef.current.emit("game-won", { 
        gameSessionUuid, 
        winner: currentTurn === playerUuid ? playerUuid : opponent?.uuid 
      })
    }
    
    setTimeout(() => {
      if (gameMode === 'ai') {
        startNewRound()
        setGameOver(false)
      }
    }, 3000)
  }

  const handleTimeUp = () => {
    setGameOver(true)
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      socketRef.current.emit("game-won", { gameSessionUuid, winner: null })
    }
  }

  const handleStartGame = (mode: GameMode, difficulty?: GameDifficulty) => {
    setGameMode(mode)
    setShowMenu(false)
    setLoading(false)
    
    if (mode === 'ai') {
      initializeGame()
    }
  }

  if (showMenu) {
    return <GameMenu onStartGame={handleStartGame} />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <div className="text-4xl mb-4 animate-spin">🔄</div>
          <div className="text-2xl text-white mb-2">Loading game...</div>
          <div className="text-white/70">{connectionStatus}</div>
        </div>
      </div>
    )
  }

  if (gameMode === 'multiplayer' && (!room || !currentPlayer || !opponent)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <div className="text-4xl mb-4">❌</div>
          <div className="text-2xl text-red-300">Error: Could not load game data</div>
        </div>
      </div>
    )
  }

  if (!currentWord) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <div className="text-4xl mb-4">📝</div>
          <div className="text-2xl text-white">Preparing word...</div>
        </div>
      </div>
    )
  }

  const isMyTurn = gameMode === 'ai' ? currentTurn === 'player' : currentTurn === playerUuid
  const wordCompleted = isWordComplete(gameBoard)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2">🔤 Word Fill Challenge</h1>
          <div className="text-white/80 text-lg font-medium">
            {gameMode === 'multiplayer' ? 'Multiplayer Mode' : 'VS AI Mode'}
          </div>
        </div>

        {/* Connection Status for Multiplayer */}
        {gameMode === 'multiplayer' && (
          <div className="text-center mb-6">
            <div
              className={`text-sm px-4 py-2 rounded-full inline-block font-medium ${
                connectionStatus.includes("Connected")
                  ? "bg-green-400/20 text-green-300 border border-green-400/30"
                  : connectionStatus.includes("Error") || connectionStatus.includes("Disconnected")
                    ? "bg-red-400/20 text-red-300 border border-red-400/30"
                    : "bg-yellow-400/20 text-yellow-300 border border-yellow-400/30"
              }`}
            >
              {connectionStatus}
            </div>
          </div>
        )}

        {/* Player Info */}
        {gameMode === 'multiplayer' && room && currentPlayer && opponent && (
          <PlayerInfo
            players={[currentPlayer, opponent]}
            currentTurn={currentTurn}
            playerUuid={playerUuid || ''}
            gameOver={gameOver}
            gameSessionUuid={gameSessionUuid || ''}
          />
        )}

        {/* Game Stats */}
        <GameStats
          stats={stats}
          timeLeft={timeLeft}
          round={room?.round || 1}
          maxRounds={room?.maxRounds || 5}
        />

        {/* Word Hint */}
        <WordHint
          wordData={currentWord}
          showHint={showHint}
          onToggleHint={() => setShowHint(!showHint)}
        />

        {/* Game Status */}
        <div className="text-center mb-8">
          {wordCompleted ? (
            <div className="bg-gradient-to-r from-green-400/20 to-emerald-400/20 backdrop-blur-lg rounded-xl p-6 border border-green-300/30">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-2xl font-bold text-white mb-2">Word Completed!</div>
              <div className="text-green-300 text-lg">{currentWord.word}</div>
            </div>
          ) : gameOver ? (
            <div className="bg-gradient-to-r from-red-400/20 to-pink-400/20 backdrop-blur-lg rounded-xl p-6 border border-red-300/30">
              <div className="text-4xl mb-2">⏰</div>
              <div className="text-2xl font-bold text-white mb-2">Time&apos;s Up!</div>
              <div className="text-red-300 text-lg">The word was: {currentWord.word}</div>
            </div>
          ) : (
            <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full font-bold text-lg transition-all duration-300 ${
              isMyTurn
                ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg'
                : 'bg-gradient-to-r from-orange-400 to-red-400 text-white shadow-lg'
            }`}>
              {isMyTurn ? (
                <>
                  <span className="text-2xl animate-bounce">🎯</span>
                  <span>Your Turn!</span>
                </>
              ) : (
                <>
                  <span className="text-2xl animate-spin">⏳</span>
                  <span>Waiting for opponent...</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Game Board */}
        <GameBoard
          gameBoard={gameBoard}
          currentWord={currentWord.word}
          onLetterClick={handleLetterClick}
          isMyTurn={isMyTurn}
          gameOver={gameOver || wordCompleted}
          selectedPosition={selectedPosition}
        />

        {/* Letter Input */}
        {!wordCompleted && (
          <LetterInput
            onSubmit={handleLetterSubmit}
            selectedPosition={selectedPosition}
            isMyTurn={isMyTurn}
            gameOver={gameOver}
          />
        )}

        {/* Game Over Actions */}
        {(gameOver || wordCompleted) && gameMode === 'multiplayer' && (
          <div className="text-center mt-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 inline-block">
              <div className="text-2xl font-bold text-white mb-4">
                {winner ? (
                  <span className="text-green-300">
                    🏆 {room?.players.find(p => p.uuid === winner)?.name} Wins!
                  </span>
                ) : (
                  <span className="text-yellow-300">🤝 It&apos;s a Draw!</span>
                )}
              </div>
              <button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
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
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <div className="text-4xl mb-4 animate-spin">🔄</div>
          <div className="text-2xl text-white mb-2">Loading game...</div>
        </div>
      </div>
    }>
      <GameComponent />
    </Suspense>
  )
}