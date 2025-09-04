"use client"

import React from 'react'
import { Player, GameStats } from '../types'

interface PlayerStatsProps {
  players: Player[]
  currentPlayer: Player | null
  gameStats: GameStats
  gameTime: number
}

const PlayerStats: React.FC<PlayerStatsProps> = ({ players, currentPlayer, gameStats, gameTime }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 shadow-xl border border-white/20">
      <h3 className="text-2xl font-bold text-white mb-6 text-center">🏆 Game Statistics</h3>
      
      {/* Game Timer */}
      <div className="text-center mb-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg p-4">
          <div className="text-white text-lg font-semibold">Game Time</div>
          <div className="text-white text-3xl font-bold">{formatTime(gameTime)}</div>
        </div>
      </div>

      {/* Player Rankings */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-white mb-3">🥇 Leaderboard</h4>
        <div className="space-y-2">
          {sortedPlayers.map((player, index) => (
            <div 
              key={player.uuid}
              className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                currentPlayer?.uuid === player.uuid 
                  ? 'bg-blue-500/30 border-2 border-blue-400' 
                  : 'bg-white/10 hover:bg-white/20'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`text-2xl ${
                  index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'
                }`}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                </div>
                <img 
                  src={player.profileImage || '/placeholder.svg?height=40&width=40'} 
                  alt={player.name}
                  className="w-10 h-10 rounded-full border-2 border-white/30"
                />
                <div>
                  <div className="text-white font-semibold">{player.name}</div>
                  <div className={`text-sm ${
                    player.isAlive ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {player.isAlive ? '✅ Alive' : '💀 Eliminated'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-bold text-lg">{player.score}</div>
                <div className="text-white/70 text-sm">{player.kills}K / {player.deaths}D</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Player Stats */}
      {currentPlayer && (
        <div className="mb-6">
          <h4 className="text-lg font-semibold text-white mb-3">📊 Your Stats</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg p-4 border border-green-400/30">
              <div className="text-green-400 text-sm font-medium">Health</div>
              <div className="text-white text-2xl font-bold">
                {currentPlayer.health}/{currentPlayer.maxHealth}
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentPlayer.health / currentPlayer.maxHealth) * 100}%` }}
                />
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg p-4 border border-blue-400/30">
              <div className="text-blue-400 text-sm font-medium">Ammunition</div>
              <div className="text-white text-2xl font-bold">
                {currentPlayer.ammunition}/{currentPlayer.maxAmmunition}
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentPlayer.ammunition / currentPlayer.maxAmmunition) * 100}%` }}
                />
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-lg p-4 border border-yellow-400/30">
              <div className="text-yellow-400 text-sm font-medium">Accuracy</div>
              <div className="text-white text-2xl font-bold">
                {gameStats.shotsFired > 0 ? Math.round((gameStats.shotsHit / gameStats.shotsFired) * 100) : 0}%
              </div>
              <div className="text-white/70 text-sm">
                {gameStats.shotsHit}/{gameStats.shotsFired} hits
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg p-4 border border-purple-400/30">
              <div className="text-purple-400 text-sm font-medium">K/D Ratio</div>
              <div className="text-white text-2xl font-bold">
                {currentPlayer.deaths > 0 ? (currentPlayer.kills / currentPlayer.deaths).toFixed(1) : currentPlayer.kills.toFixed(1)}
              </div>
              <div className="text-white/70 text-sm">
                {currentPlayer.kills} kills, {currentPlayer.deaths} deaths
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Weapon Info */}
      {currentPlayer && (
        <div>
          <h4 className="text-lg font-semibold text-white mb-3">🔫 Weapon</h4>
          <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-lg p-4 border border-orange-400/30">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-orange-400 font-semibold">{currentPlayer.weapon.name}</div>
                <div className="text-white/70 text-sm">Damage: {currentPlayer.weapon.damage}</div>
              </div>
              <div className="text-right">
                <div className="text-white text-lg font-bold">🔥 {currentPlayer.weapon.fireRate}/s</div>
                <div className="text-white/70 text-sm">Fire Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlayerStats