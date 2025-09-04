"use client"

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'

interface MainMenuProps {
  onModeSelect: (mode: 'multiplayer' | 'ai') => void
}

const MainMenu: React.FC<MainMenuProps> = ({ onModeSelect }) => {
  const [selectedMode, setSelectedMode] = useState<'multiplayer' | 'ai' | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleModeSelect = async (mode: 'multiplayer' | 'ai') => {
    setSelectedMode(mode)
    setIsLoading(true)
    
    try {
      if (mode === 'multiplayer') {
        // Create multiplayer game session
        const response = await fetch('/api/create-game', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            gameMode: 'multiplayer',
            maxPlayers: 2
          })
        })
        
        const data = await response.json()
        if (data.status && data.payload) {
          const { gameSessionUuid, playerUuid } = data.payload
          router.push(`/game?gameSessionUuid=${gameSessionUuid}&uuid=${playerUuid}`)
        }
      } else {
        // Start AI mode
        onModeSelect(mode)
      }
    } catch (error) {
      console.error('Error creating game:', error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
      
      <div className="relative z-10 max-w-4xl w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-4">
            BATTLE ARENA
          </h1>
          <p className="text-xl md:text-2xl text-white/80 font-light">
            Choose your battlefield and dominate the arena
          </p>
        </div>

        {/* Game Mode Selection */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Multiplayer Mode */}
          <div 
            className={`group relative overflow-hidden rounded-2xl transition-all duration-500 cursor-pointer transform hover:scale-105 ${
              selectedMode === 'multiplayer' ? 'ring-4 ring-blue-500' : ''
            }`}
            onClick={() => !isLoading && handleModeSelect('multiplayer')}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm" />
            <div className="relative p-8 bg-white/10 backdrop-blur-md border border-white/20 h-full">
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:animate-bounce">⚔️</div>
                <h3 className="text-3xl font-bold text-white mb-4">Multiplayer</h3>
                <p className="text-white/80 mb-6 text-lg">
                  Battle against real players in intense PvP combat
                </p>
                <div className="space-y-2 text-white/70">
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Real-time multiplayer</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Cross-device gameplay</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    <span>Competitive ranking</span>
                  </div>
                </div>
              </div>
              
              {isLoading && selectedMode === 'multiplayer' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <div>Creating game...</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Mode */}
          <div 
            className={`group relative overflow-hidden rounded-2xl transition-all duration-500 cursor-pointer transform hover:scale-105 ${
              selectedMode === 'ai' ? 'ring-4 ring-red-500' : ''
            }`}
            onClick={() => !isLoading && handleModeSelect('ai')}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-red-600/20 to-orange-600/20 backdrop-blur-sm" />
            <div className="relative p-8 bg-white/10 backdrop-blur-md border border-white/20 h-full">
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:animate-pulse">🤖</div>
                <h3 className="text-3xl font-bold text-white mb-4">VS AI</h3>
                <p className="text-white/80 mb-6 text-lg">
                  Test your skills against intelligent AI opponents
                </p>
                <div className="space-y-2 text-white/70">
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    <span>Smart AI behavior</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <span>Multiple difficulty levels</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    <span>Practice mode</span>
                  </div>
                </div>
              </div>
              
              {isLoading && selectedMode === 'ai' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <div>Starting AI mode...</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="text-center">
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <h4 className="text-xl font-semibold text-white mb-4">🎮 Game Features</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-white/80">
              <div className="flex flex-col items-center space-y-2">
                <span className="text-2xl">🎯</span>
                <span className="text-sm">Precision Shooting</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <span className="text-2xl">💥</span>
                <span className="text-sm">Dynamic Combat</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <span className="text-2xl">🏆</span>
                <span className="text-sm">Scoring System</span>
              </div>
              <div className="flex flex-col items-center space-y-2">
                <span className="text-2xl">⚡</span>
                <span className="text-sm">Power-ups</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainMenu