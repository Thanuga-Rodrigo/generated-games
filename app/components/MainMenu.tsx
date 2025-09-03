import React from 'react';

interface MainMenuProps {
  onSelectMode: (mode: 'multiplayer' | 'ai') => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onSelectMode }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>
      
      <div className="relative z-10 text-center">
        {/* Title */}
        <div className="mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-2xl">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Tic-Tac-Toe
            </span>
          </h1>
          <p className="text-xl text-gray-300 font-medium">
            Choose your game mode
          </p>
        </div>
        
        {/* Game mode buttons */}
        <div className="space-y-6">
          <button
            onClick={() => onSelectMode('multiplayer')}
            className="group relative w-80 p-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl hover:bg-white/20 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="relative z-10">
              <div className="text-4xl mb-3">🌐</div>
              <h3 className="text-2xl font-bold text-white mb-2">Multiplayer</h3>
              <p className="text-gray-300 text-sm">
                Play with friends online in real-time
              </p>
            </div>
            
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:to-pink-600/10 transition-all duration-300" />
          </button>
          
          <button
            onClick={() => onSelectMode('ai')}
            className="group relative w-80 p-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl hover:bg-white/20 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <div className="relative z-10">
              <div className="text-4xl mb-3">🤖</div>
              <h3 className="text-2xl font-bold text-white mb-2">VS AI</h3>
              <p className="text-gray-300 text-sm">
                Challenge our intelligent AI opponent
              </p>
            </div>
            
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-600/0 to-cyan-600/0 group-hover:from-blue-600/10 group-hover:to-cyan-600/10 transition-all duration-300" />
          </button>
        </div>
        
        {/* Decorative elements */}
        <div className="mt-12 flex justify-center space-x-8 text-white/30">
          <div className="text-2xl animate-bounce" style={{ animationDelay: '0s' }}>✨</div>
          <div className="text-2xl animate-bounce" style={{ animationDelay: '0.5s' }}>🎮</div>
          <div className="text-2xl animate-bounce" style={{ animationDelay: '1s' }}>⚡</div>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;