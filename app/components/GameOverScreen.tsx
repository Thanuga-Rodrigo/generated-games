"use client"

import React from 'react'
import { Player, GameStats } from '../types'

interface GameOverScreenProps {
  winner: Player | null
  players: Player[]
  currentPlayer: Player | null
  gameStats: GameStats
  gameTime: number
  onPlayAgain: () => void
  onMainMenu: () => void
  isDraw?: boolean
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
  winner,
  players,
  currentPlayer,
  gameStats,
  gameTime,
  onPlayAgain,
  onMainMenu,
  isDraw = false
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const isWinner = winner && currentPlayer && winner.uuid === currentPlayer.uuid
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-2xl w-full border border-white/20 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          {isDraw ? (
            <>
              <div className="text-6xl mb-4">🤝</div>
              <h2 className="text-4xl font-bold text-yellow-400 mb-2">It&apos;s a Draw!</h2>
              <p className="text-white/80 text-lg">Great battle, warriors!</p>
            </>
          ) : isWinner ? (
            <>
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-4xl font-bold text-green-400 mb-2">Victory!</h2>
              <p className="text-white/80 text-lg">Congratulations, you dominated the arena!</p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">💀</div>
              <h2 className="text-4xl font-bold text-red-400 mb-2">Defeated</h2>
              <p className="text-white/80 text-lg">Better luck next time, warrior!</p>
            </>
          )}
        </div>

        {/* Winner Info */}
        {winner && !isDraw && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl p-6 mb-6 border border-yellow-400/30">
            <div className="flex items-center justify-center space-x-4">
              <img 
                src={winner.profileImage || '/placeholder.svg?height=60&width=60'} 
                alt={winner.name}
                className="w-15 h-15 rounded-full border-4 border-yellow-400"
              />
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400">👑 {winner.name}</div>
                <div className="text-white/80">Arena Champion</div>
                <div className="text-yellow-300 font-semibold">{winner.score} points</div>
              </div>
            </div>
          </div>
        )}

        {/* Final Leaderboard */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-white mb-4 text-center">🏆 Final Rankings</h3>
          <div className="space-y-3">
            {sortedPlayers.map((player, index) => (
              <div 
                key={player.uuid}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  currentPlayer?.uuid === player.uuid 
                    ? 'bg-blue-500/30 border-2 border-blue-400' 
                    : 'bg-white/10'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                  </div>
                  <img 
                    src={player.profileImage || '/placeholder.svg?height=40&width=40'} 
                    alt={player.name}
                    className="w-10 h-10 rounded-full border-2 border-white/30"
                  />
                  <div>
                    <div className="text-white font-semibold">{player.name}</div>
                    <div className="text-white/70 text-sm">
                      {player.kills} kills • {player.deaths} deaths
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold text-xl">{player.score}</div>
                  <div className="text-white/70 text-sm">points</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Game Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg p-4 text-center border border-blue-400/30">
            <div className="text-blue-400 text-sm font-medium">Game Time</div>
            <div className="text-white text-xl font-bold">{formatTime(gameTime)}</div>
          </div>
          
          <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg p-4 text-center border border-green-400/30">
            <div className="text-green-400 text-sm font-medium">Your Kills</div>
            <div className="text-white text-xl font-bold">{currentPlayer?.kills || 0}</div>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-lg p-4 text-center border border-yellow-400/30">
            <div className="text-yellow-400 text-sm font-medium">Accuracy</div>
            <div className="text-white text-xl font-bold">
              {gameStats.shotsFired > 0 ? Math.round((gameStats.shotsHit / gameStats.shotsFired) * 100) : 0}%
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg p-4 text-center border border-purple-400/30">
            <div className="text-purple-400 text-sm font-medium">Your Score</div>
            <div className="text-white text-xl font-bold">{currentPlayer?.score || 0}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={onPlayAgain}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            🔄 Play Again
          </button>
          
          <button
            onClick={onMainMenu}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  )
}

export default GameOverScreen