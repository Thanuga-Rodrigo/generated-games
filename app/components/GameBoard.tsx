import React from 'react';

interface GameBoardProps {
  gameBoard: string[];
  currentWord: string;
  onLetterClick: (position: number) => void;
  isMyTurn: boolean;
  gameOver: boolean;
  selectedPosition: number | null;
}

const GameBoard: React.FC<GameBoardProps> = ({
  gameBoard,
  currentWord,
  onLetterClick,
  isMyTurn,
  gameOver,
  selectedPosition
}) => {
  return (
    <div className="flex justify-center mb-8">
      <div className="bg-white/20 backdrop-blur-lg p-8 rounded-2xl shadow-2xl border border-white/30">
        <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
          {gameBoard.map((letter, index) => {
            const isBlank = letter === '_';
            const isSelected = selectedPosition === index;
            const isClickable = isBlank && isMyTurn && !gameOver;
            
            return (
              <button
                key={index}
                className={`
                  w-16 h-16 text-2xl font-bold rounded-xl border-2 transition-all duration-300 transform
                  ${isBlank
                    ? isSelected
                      ? 'bg-yellow-400 border-yellow-500 text-yellow-900 scale-110 shadow-lg'
                      : isClickable
                        ? 'bg-white/30 border-white/50 text-white hover:bg-white/40 hover:border-white/70 hover:scale-105 cursor-pointer shadow-md'
                        : 'bg-gray-300/50 border-gray-400/50 text-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-500 text-white shadow-lg'
                  }
                  ${isClickable ? 'hover:shadow-xl' : ''}
                `}
                onClick={() => isClickable && onLetterClick(index)}
                disabled={!isClickable}
              >
                {isBlank ? (
                  <span className="text-3xl opacity-60">?</span>
                ) : (
                  <span className="animate-fadeIn">{letter}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GameBoard;