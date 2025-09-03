"use client";

import { motion } from 'framer-motion';

interface GameBoardProps {
  board: (string | null)[];
  onSquareClick: (index: number) => void;
  isMyTurn: boolean;
  gameOver: boolean;
  winningLine?: number[] | null;
}

export default function GameBoard({ board, onSquareClick, isMyTurn, gameOver, winningLine }: GameBoardProps) {
  const isSquareWinning = (index: number) => {
    return winningLine?.includes(index) || false;
  };

  return (
    <div className="relative">
      <motion.div 
        className="grid grid-cols-3 gap-3 p-6 bg-white/20 backdrop-blur-lg rounded-2xl border border-white/30 shadow-2xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {board.map((square, index) => (
          <motion.button
            key={index}
            className={`
              relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl font-bold text-3xl sm:text-4xl
              transition-all duration-300 transform
              ${
                square
                  ? square === 'X'
                    ? `bg-gradient-to-br from-blue-400 to-blue-600 text-white shadow-lg ${
                        isSquareWinning(index) ? 'ring-4 ring-yellow-400 animate-pulse' : ''
                      }`
                    : `bg-gradient-to-br from-red-400 to-red-600 text-white shadow-lg ${
                        isSquareWinning(index) ? 'ring-4 ring-yellow-400 animate-pulse' : ''
                      }`
                  : isMyTurn && !gameOver
                    ? 'bg-white/40 hover:bg-white/60 hover:scale-105 cursor-pointer border-2 border-white/50 hover:border-white/80'
                    : 'bg-white/20 cursor-not-allowed border-2 border-white/30 opacity-60'
              }
            `}
            onClick={() => onSquareClick(index)}
            disabled={!isMyTurn || gameOver || square !== null}
            whileHover={isMyTurn && !gameOver && !square ? { scale: 1.05 } : {}}
            whileTap={isMyTurn && !gameOver && !square ? { scale: 0.95 } : {}}
          >
            {square && (
              <motion.span
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="drop-shadow-lg"
              >
                {square}
              </motion.span>
            )}
            
            {!square && isMyTurn && !gameOver && (
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-400/20 to-pink-400/20"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
            )}
          </motion.button>
        ))}
      </motion.div>
      
      {gameOver && (
        <motion.div
          className="absolute inset-0 bg-black/20 rounded-2xl flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="bg-white/90 backdrop-blur-sm rounded-xl px-6 py-3 shadow-xl"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <span className="text-2xl font-bold text-gray-800">Game Over!</span>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}