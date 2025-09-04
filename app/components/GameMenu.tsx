import React, { useState } from 'react';
import { GameMode, GameDifficulty } from '../types/game';

interface GameMenuProps {
  onStartGame: (mode: GameMode, difficulty?: GameDifficulty) => void;
}

const GameMenu: React.FC<GameMenuProps> = ({ onStartGame }) => {
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>('medium');
  
  const handleModeSelect = (mode: GameMode) => {
    setSelectedMode(mode);
    if (mode === 'multiplayer') {
      onStartGame(mode);
    }
  };
  
  const handleStartAI = () => {
    if (selectedMode === 'ai') {
      onStartGame('ai', selectedDifficulty);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 animate-pulse">
            🔤 Word Fill
          </h1>
          <p className="text-white/80 text-xl font-medium">
            Complete words by filling in the missing letters!
          </p>
        </div>
        
        {/* Game Mode Selection */}
        <div className="space-y-6">
          {/* Multiplayer Mode */}
          <div 
            onClick={() => handleModeSelect('multiplayer')}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-lg rounded-2xl p-8 border border-white/20 cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-2xl group"
          >
            <div className="flex items-center space-x-6">
              <div className="text-6xl group-hover:animate-bounce">👥</div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-2">Multiplayer</h2>
                <p className="text-white/70 text-lg">
                  Challenge friends in real-time word battles
                </p>
                <div className="flex items-center space-x-2 mt-3">
                  <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-sm font-bold">
                    Online
                  </span>
                  <span className="text-white/60 text-sm">2 Players</span>
                </div>
              </div>
              <div className="text-white/60 text-2xl group-hover:text-white transition-colors">
                →
              </div>
            </div>
          </div>
          
          {/* AI Mode */}
          <div 
            onClick={() => handleModeSelect('ai')}
            className={`bg-white/10 backdrop-blur-lg rounded-2xl p-8 border transition-all duration-300 transform hover:scale-105 hover:shadow-2xl cursor-pointer group ${
              selectedMode === 'ai' 
                ? 'border-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20' 
                : 'border-white/20 hover:bg-white/20'
            }`}
          >
            <div className="flex items-center space-x-6">
              <div className="text-6xl group-hover:animate-bounce">🤖</div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-white mb-2">VS AI</h2>
                <p className="text-white/70 text-lg">
                  Test your skills against intelligent AI
                </p>
                <div className="flex items-center space-x-2 mt-3">
                  <span className="bg-blue-400 text-blue-900 px-3 py-1 rounded-full text-sm font-bold">
                    Offline
                  </span>
                  <span className="text-white/60 text-sm">Single Player</span>
                </div>
              </div>
              <div className="text-white/60 text-2xl group-hover:text-white transition-colors">
                →
              </div>
            </div>
            
            {/* Difficulty Selection for AI Mode */}
            {selectedMode === 'ai' && (
              <div className="mt-6 pt-6 border-t border-white/20">
                <h3 className="text-white font-bold mb-4">Select Difficulty:</h3>
                <div className="grid grid-cols-3 gap-3">
                  {(['easy', 'medium', 'hard'] as GameDifficulty[]).map((difficulty) => (
                    <button
                      key={difficulty}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDifficulty(difficulty);
                      }}
                      className={`py-3 px-4 rounded-xl font-bold transition-all duration-200 ${
                        selectedDifficulty === difficulty
                          ? difficulty === 'easy'
                            ? 'bg-green-500 text-white'
                            : difficulty === 'medium'
                            ? 'bg-yellow-500 text-white'
                            : 'bg-red-500 text-white'
                          : 'bg-white/20 text-white/70 hover:bg-white/30'
                      }`}
                    >
                      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartAI();
                  }}
                  className="w-full mt-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  🚀 Start AI Game
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Footer */}
        <div className="text-center mt-12 text-white/60">
          <p className="text-sm">
            Choose your preferred game mode to begin the word-filling adventure!
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameMenu;