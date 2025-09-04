"use client"

import React from 'react'
import { Player, Projectile, PowerUp } from '../types'

interface GameArenaProps {
  players: Player[]
  projectiles: Projectile[]
  powerUps: PowerUp[]
  currentPlayer: Player | null
  onPlayerMove: (direction: { x: number; y: number }) => void
  onPlayerShoot: (direction: { x: number; y: number }) => void
  gameWidth: number
  gameHeight: number
}

const GameArena: React.FC<GameArenaProps> = ({
  players,
  projectiles,
  powerUps,
  currentPlayer,
  onPlayerMove,
  onPlayerShoot,
  gameWidth = 800,
  gameHeight = 600
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!currentPlayer || !currentPlayer.isAlive) return

    const moveSpeed = 5
    const direction = { x: 0, y: 0 }

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        direction.y = -moveSpeed
        break
      case 's':
      case 'arrowdown':
        direction.y = moveSpeed
        break
      case 'a':
      case 'arrowleft':
        direction.x = -moveSpeed
        break
      case 'd':
      case 'arrowright':
        direction.x = moveSpeed
        break
      case ' ':
        e.preventDefault()
        const shootDirection = {
          x: Math.cos(currentPlayer.direction),
          y: Math.sin(currentPlayer.direction)
        }
        onPlayerShoot(shootDirection)
        return
    }

    if (direction.x !== 0 || direction.y !== 0) {
      onPlayerMove(direction)
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!currentPlayer) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    
    // Update player direction (this would be handled by parent component)
  }

  const handleClick = (e: React.MouseEvent) => {
    if (!currentPlayer || !currentPlayer.isAlive) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    
    const direction = {
      x: mouseX - currentPlayer.position.x,
      y: mouseY - currentPlayer.position.y
    }
    
    const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
    direction.x /= length
    direction.y /= length
    
    onPlayerShoot(direction)
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div
        className="relative bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 border-4 border-slate-600 rounded-xl shadow-2xl cursor-crosshair"
        style={{ width: gameWidth, height: gameHeight }}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      >
        {/* Grid Pattern Background */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }}
        />

        {/* Power-ups */}
        {powerUps.map((powerUp) => (
          <div
            key={powerUp.id}
            className={`absolute w-6 h-6 rounded-full animate-pulse shadow-lg ${
              powerUp.type === 'health' ? 'bg-green-500 shadow-green-400' :
              powerUp.type === 'ammo' ? 'bg-blue-500 shadow-blue-400' :
              powerUp.type === 'damage' ? 'bg-red-500 shadow-red-400' :
              'bg-yellow-500 shadow-yellow-400'
            }`}
            style={{
              left: powerUp.position.x - 12,
              top: powerUp.position.y - 12,
              boxShadow: `0 0 20px ${powerUp.type === 'health' ? '#10b981' : powerUp.type === 'ammo' ? '#3b82f6' : powerUp.type === 'damage' ? '#ef4444' : '#eab308'}`
            }}
          >
            <div className="w-full h-full flex items-center justify-center text-white text-xs font-bold">
              {powerUp.type === 'health' ? '❤️' : powerUp.type === 'ammo' ? '🔫' : powerUp.type === 'damage' ? '💥' : '⚡'}
            </div>
          </div>
        ))}

        {/* Players */}
        {players.map((player) => (
          <div key={player.uuid} className="absolute">
            {/* Player Body */}
            <div
              className={`relative w-12 h-12 rounded-full border-4 transition-all duration-100 ${
                player.isAlive 
                  ? currentPlayer?.uuid === player.uuid 
                    ? 'bg-gradient-to-br from-blue-400 to-blue-600 border-blue-300 shadow-lg shadow-blue-400/50'
                    : 'bg-gradient-to-br from-red-400 to-red-600 border-red-300 shadow-lg shadow-red-400/50'
                  : 'bg-gray-500 border-gray-400 opacity-50'
              }`}
              style={{
                left: player.position.x - 24,
                top: player.position.y - 24,
                transform: `rotate(${player.direction}rad)`
              }}
            >
              {/* Player Direction Indicator */}
              <div className="absolute w-2 h-2 bg-white rounded-full" style={{ right: -4, top: '50%', transform: 'translateY(-50%)' }} />
              
              {/* Player Name */}
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-white text-xs font-bold bg-black/50 px-2 py-1 rounded whitespace-nowrap">
                {player.name}
              </div>
              
              {/* Health Bar */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-16">
                <div className="bg-gray-700 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${
                      player.health > 60 ? 'bg-green-500' :
                      player.health > 30 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(player.health / player.maxHealth) * 100}%` }}
                  />
                </div>
                <div className="text-white text-xs text-center mt-1">
                  {player.health}/{player.maxHealth}
                </div>
              </div>
              
              {/* Ammo Indicator */}
              <div className="absolute -right-8 top-1/2 transform -translate-y-1/2">
                <div className="text-white text-xs bg-black/50 px-1 py-0.5 rounded">
                  🔫 {player.ammunition}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Projectiles */}
        {projectiles.map((projectile) => (
          <div
            key={projectile.id}
            className="absolute w-2 h-2 bg-yellow-400 rounded-full shadow-lg animate-pulse"
            style={{
              left: projectile.position.x - 4,
              top: projectile.position.y - 4,
              boxShadow: '0 0 10px #facc15'
            }}
          />
        ))}

        {/* Game Controls Hint */}
        <div className="absolute bottom-4 left-4 text-white/70 text-sm">
          <div className="bg-black/30 backdrop-blur-sm rounded-lg p-3">
            <div className="font-semibold mb-1">Controls:</div>
            <div>WASD / Arrow Keys: Move</div>
            <div>Mouse: Aim & Click to Shoot</div>
            <div>Space: Quick Shoot</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GameArena