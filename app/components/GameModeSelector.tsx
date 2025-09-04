import React from 'react';

interface GameModeSelectorProps {
  onSelectMode: (mode: 'multiplayer' | 'ai') => void;
}

const GameModeSelector: React.FC<GameModeSelectorProps> = ({ onSelectMode }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full transform hover:scale-105 transition-all duration-300">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🔤</div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Word Fill Challenge
          </h1>
          <p className="text-gray-600">
            Complete words by filling in the missing letters!
          </p>
        </div>

        <div className="space-y-4">
          {/* Multiplayer Mode */}
          <button
            onClick={() => onSelectMode('multiplayer')}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">👥</span>
                <div className="text-left">
                  <div className="font-bold">Multiplayer</div>
                  <div className="text-sm opacity-90">Play with friends online</div>
                </div>
              </div>
              <div className="text-2xl group-hover:translate-x-1 transition-transform">
                →
              </div>
            </div>
          </button>

          {/* AI Mode */}
          <button
            onClick={() => onSelectMode('ai')}
            className="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white p-6 rounded-2xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-3xl">🤖</span>
                <div className="text-left">
                  <div className="font-bold">VS AI</div>
                  <div className="text-sm opacity-90">Challenge the computer</div>
                </div>
              </div>
              <div className="text-2xl group-hover:translate-x-1 transition-transform">
                →
              </div>
            </div>
          </button>
        </div>

        <div className="mt-8 text-center">
          <div className="flex justify-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <span>🏆</span>
              <span>Score Points</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>⏱️</span>
              <span>Timed Rounds</span>
            </div>
            <div className="flex items-center space-x-1">
              <span>💡</span>
              <span>Hints Available</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeSelector;