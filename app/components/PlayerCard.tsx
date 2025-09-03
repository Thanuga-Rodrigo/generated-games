"use client";

import { motion } from 'framer-motion';
import { Player } from '../types/game';

interface PlayerCardProps {
  player: Player;
  isCurrentTurn: boolean;
  isCurrentUser: boolean;
  gameOver: boolean;
  isWinner?: boolean;
}

export default function PlayerCard({ player, isCurrentTurn, isCurrentUser, gameOver, isWinner }: PlayerCardProps) {
  return (
    <motion.div
      className={`
        relative p-6 rounded-2xl backdrop-blur-lg border transition-all duration-300
        ${
          isWinner
            ? 'bg-gradient-to-br from-yellow-400/30 to-orange-400/30 border-yellow-400/50 shadow-2xl'
            : isCurrentTurn && !gameOver
              ? 'bg-gradient-to-br from-green-400/20 to-emerald-400/20 border-green-400/50 shadow-xl'
              : 'bg-white/10 border-white/20 shadow-lg'
        }
      `}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Turn Indicator */}
      {isCurrentTurn && !gameOver && (
        <motion.div
          className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-lg"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="absolute inset-1 bg-white rounded-full" />
        </motion.div>
      )}
      
      {/* Winner Crown */}
      {isWinner && (
        <motion.div
          className="absolute -top-4 left-1/2 transform -translate-x-1/2"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          <span className="text-3xl">👑</span>
        </motion.div>
      )}
      
      <div className="flex items-center space-x-4">
        {/* Profile Image */}
        <div className="relative">
          <motion.img
            src={player.profileImage || '/placeholder.svg?height=80&width=80'}
            alt={player.name}
            className={`
              w-16 h-16 rounded-full object-cover border-4 transition-all duration-300
              ${
                player.symbol === 'X'
                  ? 'border-blue-400 shadow-blue-400/50'
                  : 'border-red-400 shadow-red-400/50'
              }
            `}
            whileHover={{ scale: 1.1 }}
          />
          
          {/* Symbol Badge */}
          <div className={`
            absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center
            font-bold text-white text-sm shadow-lg
            ${
              player.symbol === 'X'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600'
                : 'bg-gradient-to-r from-red-500 to-red-600'
            }
          `}>
            {player.symbol}
          </div>
        </div>
        
        {/* Player Info */}
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-xl text-white drop-shadow-lg">
              {player.name}
            </h3>
            {isCurrentUser && (
              <motion.span
                className="px-2 py-1 bg-white/20 rounded-full text-xs font-medium text-white"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                You
              </motion.span>
            )}
          </div>
          
          <p className={`
            font-semibold text-lg
            ${
              player.symbol === 'X'
                ? 'text-blue-300'
                : 'text-red-300'
            }
          `}>
            Player {player.symbol}
          </p>
          
          {/* Score */}
          <div className="mt-2 flex items-center space-x-4 text-sm text-white/80">
            <span>Score: {player.score}</span>
            {isCurrentTurn && !gameOver && (
              <motion.span
                className="text-green-300 font-medium"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Your Turn
              </motion.span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}