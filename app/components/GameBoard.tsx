import React from 'react';

interface GameBoardProps {
  board: (string | null)[];
  onSquareClick: (index: number) => void;
  disabled: boolean;
  winningLine?: number[] | null;
}

const GameBoard: React.FC<GameBoardProps> = ({ board, onSquareClick, disabled, winningLine }) => {
  const isWinningSquare = (index: number) => winningLine?.includes(index);

  return (
    <div className="relative">
      <div className="bg-white/20 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/30">
        <div className="grid grid-cols-3 gap-4">
          {board.map((value, index) => (
            <button
              key={index}
              onClick={() => onSquareClick(index)}
              disabled={disabled || value !== null}
              className={`
                w-24 h-24 text-4xl font-bold rounded-2xl transition-all duration-300 transform
                ${value === 'X' 
                  ? 'bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-lg scale-95' 
                  : value === 'O'
                  ? 'bg-gradient-to-br from-red-400 to-red-600 text-white shadow-lg scale-95'
                  : 'bg-white/30 hover:bg-white/50 hover:scale-105 active:scale-95'
                }
                ${isWinningSquare(index) ? 'ring-4 ring-yellow-400 ring-opacity-75 animate-pulse' : ''}
                ${disabled || value !== null ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'}
                backdrop-blur-sm border border-white/20
              `}
            >
              <span className={`
                ${value === 'X' ? 'text-white drop-shadow-lg' : ''}
                ${value === 'O' ? 'text-white drop-shadow-lg' : ''}
                ${!value ? 'text-transparent' : ''}
              `}>
                {value || '·'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameBoard;