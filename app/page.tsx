"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import { Player, Room, WordData, LetterInput } from "./types/game"
import { useWordGame } from "./hooks/useWordGame"
import GameHeader from "./components/GameHeader"
import WordDisplay from "./components/WordDisplay"
import GameActions from "./components/GameActions"
import GameModeSelector from "./components/GameModeSelector"

function GameContent() {
  const searchParams = useSearchParams()
  const [room, setRoom] = useState<Room | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("Connecting...")
  const [timeRemaining, setTimeRemaining] = useState(120)
  const [hintsRemaining, setHintsRemaining] = useState(3)
  const [gameMode, setGameMode] = useState<'multiplayer' | 'ai' | null>(null)
  const [currentWord, setCurrentWord] = useState<WordData | null>(null)
  const [round, setRound] = useState(1)
  const [maxRounds] = useState(5)
  const [winner, setWinner] = useState<string | null>(null)
  const [currentTurn, setCurrentTurn] = useState<string>("")
  
  const socketRef = useRef<Socket | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  
  const {
    currentInputs,
    isComplete,
    score,
    generateRandomWord,
    initializeInputs,
    updateInput,
    revealHint,
    resetGame
  } = useWordGame()

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")

  // Initialize game based on mode
  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setGameMode('multiplayer')
      initializeMultiplayerGame()
    } else {
      setGameMode(null)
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

      socket.on("word-completed", ({ playerUuid: completedPlayer, word, score: playerScore, gameBoard, currentTurn: newTurn }) => {
        if (completedPlayer !== playerUuid) {
          // Opponent completed a word
          setOpponent(prev => prev ? { ...prev, score: playerScore } : null)
        }
        setCurrentTurn(newTurn)
        generateNewWord()
      })

      socket.on("letter-filled", ({ playerUuid: movePlayer, letterIndex, letter, gameBoard, currentTurn: newTurn }) => {
        if (movePlayer !== playerUuid && currentWord) {
          updateInput(letterIndex, letter, currentWord.word)
        }
        setCurrentTurn(newTurn)
      })

      socket.on("hint-used", ({ playerUuid: hintPlayer, revealedIndex, letter }) => {
        if (hintPlayer !== playerUuid && currentWord) {
          updateInput(revealedIndex, letter, currentWord.word)
        }
      })

      socket.on("game-ended", ({ winner: gameWinner }) => {
        setWinner(gameWinner)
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

  // Timer effect
  useEffect(() => {
    if (gameMode === 'multiplayer' && !gameOver && timeRemaining > 0) {
      timerRef.current = setTimeout(() => {
        setTimeRemaining(prev => prev - 1)
      }, 1000)
    } else if (timeRemaining === 0) {
      handleTimeUp()
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [timeRemaining, gameOver, gameMode])

  // Check word completion
  useEffect(() => {
    if (isComplete && currentWord && gameMode === 'multiplayer') {
      handleWordComplete()
    }
  }, [isComplete, currentWord, gameMode])

  const initializeMultiplayerGame = async () => {
    try {
      const response = await fetch(`/api/get-room?gameSessionUuid=${gameSessionUuid}`)
      const data = await response.json()

      if (data.status && data.payload) {
        setRoom(data.payload)
        
        const current = data.payload.players.find((p: Player) => p.uuid === playerUuid)
        const opp = data.payload.players.find((p: Player) => p.uuid !== playerUuid)

        setCurrentPlayer(current || null)
        setOpponent(opp || null)
        setCurrentTurn(data.payload.gameState?.currentTurn || current?.uuid || "")
        
        // Generate first word
        generateNewWord()
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching room data:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
    }
  }

  const generateNewWord = () => {
    const difficulties = ['easy', 'medium', 'hard'] as const
    const difficulty = difficulties[Math.min(round - 1, 2)]
    const newWord = generateRandomWord(difficulty)
    setCurrentWord(newWord)
    initializeInputs(newWord)
    setTimeRemaining(120)
  }

  const handleInputChange = (index: number, value: string) => {
    if (!currentWord || !currentPlayer) return
    
    updateInput(index, value, currentWord.word)
    
    // Emit move to other players in multiplayer
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      socketRef.current.emit("fill-letter", {
        gameSessionUuid,
        playerUuid,
        letterIndex: index,
        letter: value,
        currentTurn: opponent?.uuid
      })
    }
    
    // Switch turn
    setCurrentTurn(opponent?.uuid || "")
  }

  const handleWordComplete = () => {
    if (!currentPlayer || !currentWord) return
    
    const newScore = currentPlayer.score + 10
    setCurrentPlayer(prev => prev ? { ...prev, score: newScore } : null)
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      socketRef.current.emit("complete-word", {
        gameSessionUuid,
        playerUuid,
        word: currentWord.word,
        score: newScore,
        currentTurn: playerUuid
      })
    }
    
    // Check if game should end
    if (round >= maxRounds) {
      endGame()
    } else {
      setRound(prev => prev + 1)
      setTimeout(generateNewWord, 2000)
    }
  }

  const handleHint = () => {
    if (!currentWord || hintsRemaining <= 0) return
    
    revealHint(currentWord)
    setHintsRemaining(prev => prev - 1)
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      const emptyBlanks = currentInputs.filter(input => !input.isRevealed && input.value === '')
      if (emptyBlanks.length > 0) {
        const randomBlank = emptyBlanks[Math.floor(Math.random() * emptyBlanks.length)]
        socketRef.current.emit("use-hint", {
          gameSessionUuid,
          playerUuid,
          revealedIndex: randomBlank.index,
          letter: currentWord.word[randomBlank.index]
        })
      }
    }
  }

  const handleSkip = () => {
    if (gameMode === 'multiplayer') {
      setCurrentTurn(opponent?.uuid || "")
    }
    generateNewWord()
  }

  const handleTimeUp = () => {
    if (round >= maxRounds) {
      endGame()
    } else {
      setRound(prev => prev + 1)
      generateNewWord()
    }
  }

  const endGame = () => {
    setGameOver(true)
    
    if (currentPlayer && opponent) {
      const gameWinner = currentPlayer.score > opponent.score 
        ? currentPlayer.uuid 
        : currentPlayer.score < opponent.score 
          ? opponent.uuid 
          : null
      
      setWinner(gameWinner)
      
      if (gameMode === 'multiplayer' && socketRef.current?.connected) {
        socketRef.current.emit("game-won", { gameSessionUuid, winner: gameWinner })
        sendWinnerData(gameWinner)
      }
    }
  }

  const sendWinnerData = async (winnerUuid: string | null) => {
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
    setGameMode(mode)
    if (mode === 'ai') {
      // Initialize AI game
      setCurrentPlayer({
        uuid: 'player1',
        name: 'You',
        score: 0,
        isReady: true
      })
      setOpponent({
        uuid: 'ai',
        name: 'AI Assistant',
        score: 0,
        isReady: true
      })
      setCurrentTurn('player1')
      setLoading(false)
      generateNewWord()
    }
  }

  // Show mode selector if no mode selected
  if (!gameMode) {
    return <GameModeSelector onSelectMode={handleModeSelect} />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-2xl text-center">
          <div className="text-6xl mb-4 animate-spin">🔤</div>
          <div className="text-xl mb-2 font-semibold">Loading game...</div>
          <div className="text-sm text-gray-600">{connectionStatus}</div>
        </div>
      </div>
    )
  }

  if (!currentPlayer || !opponent || !currentWord) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-400 to-pink-500 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-2xl text-center">
          <div className="text-6xl mb-4">❌</div>
          <div className="text-xl text-red-600 font-semibold">Error: Could not load game data</div>
        </div>
      </div>
    )
  }

  const isMyTurn = currentTurn === playerUuid || (gameMode === 'ai' && currentTurn === 'player1')

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        {/* Game Header */}
        <GameHeader
          players={[currentPlayer, opponent]}
          currentTurn={currentTurn}
          playerUuid={playerUuid || 'player1'}
          timeRemaining={timeRemaining}
          round={round}
          maxRounds={maxRounds}
          gameOver={gameOver}
          winner={winner}
          connectionStatus={connectionStatus}
        />

        {/* Word Display */}
        <WordDisplay
          wordData={currentWord}
          inputs={currentInputs}
          onInputChange={handleInputChange}
          isMyTurn={isMyTurn}
          gameOver={gameOver}
        />

        {/* Game Actions */}
        <GameActions
          onHint={handleHint}
          onSkip={handleSkip}
          isMyTurn={isMyTurn}
          gameOver={gameOver}
          hintsRemaining={hintsRemaining}
          canSkip={true}
        />

        {/* Game Over Screen */}
        {gameOver && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-md w-full mx-4">
              <div className="text-6xl mb-4">
                {winner === (playerUuid || 'player1') ? '🎉' : winner ? '😔' : '🤝'}
              </div>
              <div className="text-2xl font-bold mb-4">
                {winner === (playerUuid || 'player1') 
                  ? 'You Won!' 
                  : winner 
                    ? `${winner === currentPlayer.uuid ? currentPlayer.name : opponent.name} Wins!`
                    : "It's a Draw!"
                }
              </div>
              <div className="text-gray-600 mb-6">
                Final Score: {currentPlayer.name} {currentPlayer.score} - {opponent.score} {opponent.name}
              </div>
              <button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-8 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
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
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-2xl text-center">
          <div className="text-6xl mb-4 animate-spin">🔤</div>
          <div className="text-xl mb-2 font-semibold">Loading game...</div>
        </div>
      </div>
    }>
      <GameContent />
    </Suspense>
  )
}