import React from 'react';

interface GameBoardProps {
  board: (string | null)[];
  onCellClick: (index: number) => void;
  disabled: boolean;
  winningLine?: number[] | null;
}

const GameBoard: React.FC<GameBoardProps> = ({ board, onCellClick, disabled, winningLine }) => {
  const getCellClass = (index: number, value: string | null) => {
    let baseClass = "w-24 h-24 text-4xl font-bold rounded-xl border-2 transition-all duration-300 transform ";
    
    if (winningLine?.includes(index)) {
      baseClass += "bg-gradient-to-br from-green-400 to-green-600 border-green-500 text-white scale-110 shadow-lg ";
    } else if (value === 'X') {
      baseClass += "bg-gradient-to-br from-blue-400 to-blue-600 border-blue-500 text-white shadow-md ";
    } else if (value === 'O') {
      baseClass += "bg-gradient-to-br from-red-400 to-red-600 border-red-500 text-white shadow-md ";
    } else if (!disabled) {
      baseClass += "bg-white/80 backdrop-blur-sm border-gray-300 hover:border-gray-400 hover:bg-white hover:scale-105 hover:shadow-lg cursor-pointer ";
    } else {
      baseClass += "bg-gray-100 border-gray-200 cursor-not-allowed opacity-50 ";
    }
    
    return baseClass;
  };

  const getCellContent = (value: string | null) => {
    if (value === 'X') {
      return (
        <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      );
    }
    if (value === 'O') {
      return (
        <div className="w-8 h-8 mx-auto border-4 border-current rounded-full"></div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
      <div className="grid grid-cols-3 gap-3">
        {board.map((cell, index) => (
          <button
            key={index}
            className={getCellClass(index, cell)}
            onClick={() => onCellClick(index)}
            disabled={disabled || cell !== null}
          >
            <div className="flex items-center justify-center h-full">
              {getCellContent(cell)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GameBoard;