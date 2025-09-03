import React from 'react';
import { CellValue } from '../types/game';

interface GameBoardProps {
  board: (string | null)[];
  onCellClick: (index: number) => void;
  disabled: boolean;
  winningLine?: number[] | null;
  isMyTurn?: boolean;
}

const GameBoard: React.FC<GameBoardProps> = ({ 
  board, 
  onCellClick, 
  disabled, 
  winningLine = null,
  isMyTurn = true 
}) => {
  const getCellClassName = (index: number, value: string | null) => {
    const baseClasses = "w-24 h-24 text-4xl font-bold rounded-xl border-3 transition-all duration-300 transform";
    
    const isWinningCell = winningLine?.includes(index);
    
    if (value) {
      if (isWinningCell) {
        return `${baseClasses} ${value === 'X' 
          ? 'bg-gradient-to-br from-blue-400 to-blue-600 border-blue-300 text-white shadow-lg scale-105 animate-pulse' 
          : 'bg-gradient-to-br from-red-400 to-red-600 border-red-300 text-white shadow-lg scale-105 animate-pulse'}`;
      }
      return `${baseClasses} ${value === 'X' 
        ? 'bg-gradient-to-br from-blue-100 to-blue-200 border-blue-400 text-blue-700 shadow-md' 
        : 'bg-gradient-to-br from-red-100 to-red-200 border-red-400 text-red-700 shadow-md'}`;
    }
    
    if (disabled || !isMyTurn) {
      return `${baseClasses} bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200 cursor-not-allowed opacity-60`;
    }
    
    return `${baseClasses} bg-gradient-to-br from-white to-gray-50 border-gray-300 hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-50 hover:to-purple-100 hover:scale-105 hover:shadow-lg cursor-pointer`;
  };

  return (
    <div className="relative">
      <div className="grid grid-cols-3 gap-3 p-6 bg-white/20 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/30">
        {board.map((cell, index) => (
          <button
            key={index}
            className={getCellClassName(index, cell)}
            onClick={() => onCellClick(index)}
            disabled={disabled || cell !== null || !isMyTurn}
          >
            <span className="drop-shadow-sm">{cell}</span>
          </button>
        ))}
      </div>
      
      {/* Glow effect for active board */}
      {isMyTurn && !disabled && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl blur-xl -z-10 animate-pulse" />
      )}
    </div>
  );
};

export default GameBoard;