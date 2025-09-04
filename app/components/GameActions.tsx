import React from 'react';

interface GameActionsProps {
  onHint: () => void;
  onSkip: () => void;
  isMyTurn: boolean;
  gameOver: boolean;
  hintsRemaining: number;
  canSkip: boolean;
}

const GameActions: React.FC<GameActionsProps> = ({
  onHint,
  onSkip,
  isMyTurn,
  gameOver,
  hintsRemaining,
  canSkip
}) => {
  return (
    <div className="flex justify-center space-x-4 mt-8">
      {/* Hint Button */}
      <button
        onClick={onHint}
        disabled={!isMyTurn || gameOver || hintsRemaining <= 0}
        className={`
          flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform
          ${!isMyTurn || gameOver || hintsRemaining <= 0
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
            : 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:from-yellow-500 hover:to-orange-600 hover:scale-105 shadow-lg hover:shadow-xl'
          }
        `}
      >
        <span className="text-xl">💡</span>
        <span>Hint ({hintsRemaining})</span>
      </button>

      {/* Skip Button */}
      <button
        onClick={onSkip}
        disabled={!isMyTurn || gameOver || !canSkip}
        className={`
          flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform
          ${!isMyTurn || gameOver || !canSkip
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 hover:scale-105 shadow-lg hover:shadow-xl'
          }
        `}
      >
        <span className="text-xl">⏭️</span>
        <span>Skip Word</span>
      </button>
    </div>
  );
};

export default GameActions;