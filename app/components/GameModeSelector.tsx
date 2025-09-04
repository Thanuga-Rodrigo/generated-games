"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface GameModeSelectorProps {
  onModeSelect: (mode: 'multiplayer' | 'ai') => void;
}

const GameModeSelector: React.FC<GameModeSelectorProps> = ({ onModeSelect }) => {
  const [selectedMode, setSelectedMode] = useState<'multiplayer' | 'ai' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleModeSelection = async (mode: 'multiplayer' | 'ai') => {
    setSelectedMode(mode);
    setIsLoading(true);
    
    try {
      if (mode === 'multiplayer') {
        // Create multiplayer session
        const response = await fetch('/api/create-game-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameMode: 'multiplayer' })
        });
        
        const data = await response.json();
        if (data.gameSessionUuid && data.playerUuid) {
          router.push(`/game?gameSessionUuid=${data.gameSessionUuid}&uuid=${data.playerUuid}`);
        }
      } else {
        // Create AI session
        const response = await fetch('/api/create-game-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameMode: 'ai' })
        });
        
        const data = await response.json();
        if (data.gameSessionUuid && data.playerUuid) {
          router.push(`/game?gameSessionUuid=${data.gameSessionUuid}&uuid=${data.playerUuid}`);
        }
      }
    } catch (error) {
      console.error('Error creating game session:', error);
      setIsLoading(false);
      setSelectedMode(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 mb-4">
            🎯 Battle Arena
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Enter the ultimate combat experience. Choose your battlefield and dominate your opponents.
          </p>
        </div>

        {/* Game Mode Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Multiplayer Mode */}
          <div 
            className={`relative group cursor-pointer transition-all duration-300 transform hover:scale-105 ${
              selectedMode === 'multiplayer' ? 'scale-105' : ''
            }`}
            onClick={() => !isLoading && handleModeSelection('multiplayer')}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-slate-800/90 backdrop-blur-sm rounded-2xl p-8 border border-blue-500/30 group-hover:border-blue-400/50">
              <div className="text-center">
                <div className="text-6xl mb-4">⚔️</div>
                <h3 className="text-3xl font-bold text-white mb-4">Multiplayer</h3>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  Battle against real players from around the world. Test your skills in intense PvP combat.
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-center space-x-2 text-sm text-blue-300">
                    <span>🌐</span>
                    <span>Real-time multiplayer</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-blue-300">
                    <span>🏆</span>
                    <span>Competitive ranking</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-blue-300">
                    <span>👥</span>
                    <span>2-8 players</span>
                  </div>
                </div>

                <button 
                  className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 ${
                    isLoading && selectedMode === 'multiplayer'
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading && selectedMode === 'multiplayer' ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating Session...</span>
                    </div>
                  ) : (
                    'Join Battle'
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* AI Mode */}
          <div 
            className={`relative group cursor-pointer transition-all duration-300 transform hover:scale-105 ${
              selectedMode === 'ai' ? 'scale-105' : ''
            }`}
            onClick={() => !isLoading && handleModeSelection('ai')}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-slate-800/90 backdrop-blur-sm rounded-2xl p-8 border border-green-500/30 group-hover:border-green-400/50">
              <div className="text-center">
                <div className="text-6xl mb-4">🤖</div>
                <h3 className="text-3xl font-bold text-white mb-4">VS AI</h3>
                <p className="text-gray-300 mb-6 leading-relaxed">
                  Hone your skills against intelligent AI opponents. Perfect for training and solo play.
                </p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-center space-x-2 text-sm text-green-300">
                    <span>🎯</span>
                    <span>Skill training</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-green-300">
                    <span>⚡</span>
                    <span>Instant matchmaking</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-green-300">
                    <span>🎚️</span>
                    <span>Adjustable difficulty</span>
                  </div>
                </div>

                <button 
                  className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-200 ${
                    isLoading && selectedMode === 'ai'
                      ? 'bg-gray-600 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading && selectedMode === 'ai' ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Starting AI Match...</span>
                    </div>
                  ) : (
                    'Fight AI'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700">
          <h3 className="text-2xl font-bold text-white text-center mb-6">Game Features</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-2">🔫</div>
              <div className="text-white font-semibold mb-1">Multiple Weapons</div>
              <div className="text-gray-400 text-sm">Assault rifles, shotguns, snipers & more</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🗺️</div>
              <div className="text-white font-semibold mb-1">Dynamic Maps</div>
              <div className="text-gray-400 text-sm">Varied terrains and strategic positions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">⚡</div>
              <div className="text-white font-semibold mb-1">Power-ups</div>
              <div className="text-gray-400 text-sm">Health, ammo, and weapon upgrades</div>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">📊</div>
              <div className="text-white font-semibold mb-1">Live Stats</div>
              <div className="text-gray-400 text-sm">Real-time performance tracking</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeSelector;