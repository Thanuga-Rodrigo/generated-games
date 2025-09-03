import React from 'react';

interface MainMenuProps {
  onSelectMode: (mode: 'multiplayer' | 'ai') => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onSelectMode }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-2xl">
            🎮
          </h1>
          <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
            Tic Tac Toe
          </h2>
          <p className="text-xl text-white/80 drop-shadow-md">
            Choose your game mode
          </p>
        </div>

        {/* Game Mode Options */}
        <div className="space-y-6">
          {/* Multiplayer Mode */}
          <button
            onClick={() => onSelectMode('multiplayer')}
            className="w-full bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-2xl group"
          >
            <div className="text-center">
              <div className="text-5xl mb-4 group-hover:animate-bounce">
                🌐
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Online Multiplayer
              </h3>
              <p className="text-white/70 text-lg">
                Play against friends online
              </p>
            </div>
          </button>

          {/* AI Mode */}
          <button
            onClick={() => onSelectMode('ai')}
            className="w-full bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-2xl group"
          >
            <div className="text-center">
              <div className="text-5xl mb-4 group-hover:animate-pulse">
                🤖
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                VS AI
              </h3>
              <p className="text-white/70 text-lg">
                Challenge the computer
              </p>
            </div>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-white/50 text-sm">
            Select a mode to start playing
          </p>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;