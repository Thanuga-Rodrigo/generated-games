"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { io, Socket } from "socket.io-client"
import GameArena from "./components/GameArena"
import PlayerStats from "./components/PlayerStats"
import MainMenu from "./components/MainMenu"
import GameOverScreen from "./components/GameOverScreen"
import { useGameLogic } from "./hooks/useGameLogic"
import { Player, GameRoom, GameStats, Projectile, PowerUp } from "./types"

interface RoomPlayer {
  uuid: string;
  name: string;
  profileImage?: string;
}

interface RoomData {
  gameSessionUuid: string;
  players: RoomPlayer[];
}

export default function Game() {
  const searchParams = useSearchParams()
  const [gameMode, setGameMode] = useState<'menu' | 'multiplayer' | 'ai'>('menu')
  const [room, setRoom] = useState<GameRoom | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null)
  const [opponent, setOpponent] = useState<Player | null>(null)
  const [loading, setLoading] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<Player | null>(null)
  const [connectionStatus, setConnectionStatus] = useState("Disconnected")
  const socketRef = useRef<Socket | null>(null)

  const gameSessionUuid = searchParams?.get("gameSessionUuid")
  const playerUuid = searchParams?.get("uuid")

  const {
    players,
    projectiles,
    powerUps,
    gameStats,
    gameTime,
    movePlayer,
    shootProjectile,
    addPlayer,
    checkWinCondition,
    setPlayers,
    GAME_WIDTH,
    GAME_HEIGHT
  } = useGameLogic(gameMode === 'ai' ? 'ai' : 'multiplayer')

  // Initialize multiplayer game
  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setGameMode('multiplayer')
      setLoading(true)
      initializeGame()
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
          initializeGame()
        }
      })

      socket.on("player-moved", ({ playerUuid: movedPlayerUuid, position, direction }) => {
        setPlayers(prev => prev.map(player => 
          player.uuid === movedPlayerUuid 
            ? { ...player, position, direction }
            : player
        ))
      })

      socket.on("projectile-fired", () => {
        // Handle incoming projectiles from other players
        // This would be managed by the game logic hook
      })

      socket.on("player-hit", ({ playerUuid: hitPlayerUuid, damage, shooterUuid }) => {
        setPlayers(prev => prev.map(player => {
          if (player.uuid === hitPlayerUuid) {
            const newHealth = Math.max(0, player.health - damage)
            const wasKilled = newHealth === 0
            
            return {
              ...player,
              health: newHealth,
              isAlive: newHealth > 0,
              deaths: wasKilled ? player.deaths + 1 : player.deaths
            }
          }
          if (player.uuid === shooterUuid) {
            return {
              ...player,
              score: player.score + (damage >= player.health ? 100 : 25),
              kills: damage >= player.health ? player.kills + 1 : player.kills
            }
          }
          return player
        }))
      })

      socket.on("game-ended", ({ winner: winnerUuid }) => {
        const winnerPlayer = players.find(p => p.uuid === winnerUuid)
        setWinner(winnerPlayer || null)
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
  }, [gameMode, gameSessionUuid, playerUuid, players, initializeGame, opponent, setPlayers])

  // Check win condition
  useEffect(() => {
    const gameWinner = checkWinCondition()
    if (gameWinner && !gameOver) {
      setWinner(gameWinner)
      setGameOver(true)
      
      if (gameMode === 'multiplayer' && socketRef.current) {
        socketRef.current.emit("game-won", { gameSessionUuid, winner: gameWinner.uuid })
        sendWinnerData(gameWinner.uuid)
      }
    }
  }, [players, gameOver, checkWinCondition, gameMode, gameSessionUuid, sendWinnerData])

  const initializeGame = async () => {
    try {
      const response = await fetch(`/api/get-room?gameSessionUuid=${gameSessionUuid}`)
      const data = await response.json()

      if (data.status && data.payload) {
        setRoom(data.payload)
        
        const current = data.payload.players.find((p: RoomPlayer) => p.uuid === playerUuid)
        const opp = data.payload.players.find((p: RoomPlayer) => p.uuid !== playerUuid)

        if (current) {
          const currentPlayerData: Player = {
            uuid: current.uuid,
            name: current.name,
            profileImage: current.profileImage,
            position: { x: 100, y: GAME_HEIGHT / 2 },
            health: 100,
            maxHealth: 100,
            ammunition: 100,
            maxAmmunition: 100,
            score: 0,
            kills: 0,
            deaths: 0,
            isAlive: true,
            weapon: {
              name: 'Assault Rifle',
              damage: 25,
              fireRate: 5,
              range: 300,
              ammoConsumption: 1
            },
            lastShot: 0,
            direction: 0
          }
          
          setCurrentPlayer(currentPlayerData)
          addPlayer(currentPlayerData)
        }

        if (opp) {
          const opponentData: Player = {
            uuid: opp.uuid,
            name: opp.name,
            profileImage: opp.profileImage,
            position: { x: GAME_WIDTH - 100, y: GAME_HEIGHT / 2 },
            health: 100,
            maxHealth: 100,
            ammunition: 100,
            maxAmmunition: 100,
            score: 0,
            kills: 0,
            deaths: 0,
            isAlive: true,
            weapon: {
              name: 'Assault Rifle',
              damage: 25,
              fireRate: 5,
              range: 300,
              ammoConsumption: 1
            },
            lastShot: 0,
            direction: Math.PI
          }
          
          setOpponent(opponentData)
          addPlayer(opponentData)
        }
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching room data:", error)
      setLoading(false)
      setConnectionStatus("Connection Error")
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

  const handlePlayerMove = (direction: { x: number; y: number }) => {
    if (!currentPlayer || !currentPlayer.isAlive) return
    
    movePlayer(currentPlayer.uuid, direction)
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      const newPosition = {
        x: Math.max(24, Math.min(GAME_WIDTH - 24, currentPlayer.position.x + direction.x)),
        y: Math.max(24, Math.min(GAME_HEIGHT - 24, currentPlayer.position.y + direction.y))
      }
      
      socketRef.current.emit("player-move", {
        gameSessionUuid,
        playerUuid: currentPlayer.uuid,
        position: newPosition,
        direction: Math.atan2(direction.y, direction.x)
      })
    }
  }

  const handlePlayerShoot = (direction: { x: number; y: number }) => {
    if (!currentPlayer || !currentPlayer.isAlive) return
    
    shootProjectile(currentPlayer.uuid, direction)
    
    if (gameMode === 'multiplayer' && socketRef.current?.connected) {
      socketRef.current.emit("player-shoot", {
        gameSessionUuid,
        playerUuid: currentPlayer.uuid,
        direction,
        position: currentPlayer.position
      })
    }
  }

  const handleModeSelect = (mode: 'multiplayer' | 'ai') => {
    if (mode === 'ai') {
      setGameMode('ai')
      setLoading(false)
      
      // Initialize human player for AI mode
      const humanPlayer: Player = {
        uuid: 'human-player',
        name: 'You',
        position: { x: 100, y: GAME_HEIGHT / 2 },
        health: 100,
        maxHealth: 100,
        ammunition: 100,
        maxAmmunition: 100,
        score: 0,
        kills: 0,
        deaths: 0,
        isAlive: true,
        weapon: {
          name: 'Assault Rifle',
          damage: 25,
          fireRate: 5,
          range: 300,
          ammoConsumption: 1
        },
        lastShot: 0,
        direction: 0
      }
      
      setCurrentPlayer(humanPlayer)
      addPlayer(humanPlayer)
    }
  }

  const handlePlayAgain = () => {
    if (gameMode === 'multiplayer') {
      window.location.reload()
    } else {
      setGameOver(false)
      setWinner(null)
      // Reset game state for AI mode
      setPlayers([])
      handleModeSelect('ai')
    }
  }

  const handleMainMenu = () => {
    setGameMode('menu')
    setGameOver(false)
    setWinner(null)
    setCurrentPlayer(null)
    setOpponent(null)
    setRoom(null)
    setPlayers([])
  }

  if (gameMode === 'menu') {
    return <MainMenu onModeSelect={handleModeSelect} />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <div className="text-2xl font-bold text-white mb-2">Loading Battle Arena...</div>
          <div className="text-white/70">{connectionStatus}</div>
        </div>
      </div>
    )
  }

  if (gameMode === 'multiplayer' && (!room || !currentPlayer || !opponent)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-red-400 mb-4">⚠️ Connection Error</div>
          <div className="text-white/80 mb-6">Could not load game data or connect to opponent</div>
          <button 
            onClick={handleMainMenu}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Return to Main Menu
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-2">
            🎮 BATTLE ARENA
          </h1>
          
          {gameMode === 'multiplayer' && (
            <div className="flex justify-center items-center space-x-4 mb-4">
              <div className={`text-sm px-3 py-1 rounded-full ${
                connectionStatus.includes("Connected")
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : connectionStatus.includes("Error") || connectionStatus.includes("Disconnected")
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              }`}>
                {connectionStatus}
              </div>
              
              {room && (
                <div className="text-white/70 text-sm">
                  Room: {gameSessionUuid?.slice(-6)}
                </div>
              )}
            </div>
          )}
          
          {gameMode === 'ai' && (
            <div className="text-white/70 text-lg mb-4">
              🤖 Fighting AI Opponent
            </div>
          )}
        </div>

        {/* Game Content */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Game Arena */}
          <div className="lg:col-span-3">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
              <GameArena
                players={players}
                projectiles={projectiles}
                powerUps={powerUps}
                currentPlayer={currentPlayer}
                onPlayerMove={handlePlayerMove}
                onPlayerShoot={handlePlayerShoot}
                gameWidth={GAME_WIDTH}
                gameHeight={GAME_HEIGHT}
              />
            </div>
          </div>

          {/* Player Stats */}
          <div className="lg:col-span-1">
            <PlayerStats
              players={players}
              currentPlayer={currentPlayer}
              gameStats={gameStats}
              gameTime={gameTime}
            />
          </div>
        </div>

        {/* Game Over Screen */}
        {gameOver && (
          <GameOverScreen
            winner={winner}
            players={players}
            currentPlayer={currentPlayer}
            gameStats={gameStats}
            gameTime={gameTime}
            onPlayAgain={handlePlayAgain}
            onMainMenu={handleMainMenu}
            isDraw={!winner && players.filter(p => p.isAlive).length === 0}
          />
        )}
      </div>
    </div>
  )
}