"use client";

import { motion } from 'framer-motion';

interface GameStatusProps {
  status: string;
  isMyTurn: boolean;
  gameOver: boolean;
  connectionStatus: string;
}

export default function GameStatus({ status, isMyTurn, gameOver, connectionStatus }: GameStatusProps) {
  const getStatusColor = () => {
    if (gameOver) {
      if (status.includes('Winner')) return 'from-green-400 to-emerald-500';
      if (status.includes('Draw')) return 'from-yellow-400 to-orange-500';
    }
    return isMyTurn ? 'from-blue-400 to-purple-500' : 'from-gray-400 to-gray-500';
  };

  const getConnectionStatusColor = () => {
    if (connectionStatus.includes('Connected')) return 'bg-green-500';
    if (connectionStatus.includes('Error') || connectionStatus.includes('Disconnected')) return 'bg-red-500';
    return 'bg-yellow-500';
  };

  return (
    <div className="text-center space-y-4">
      {/* Connection Status */}
      <motion.div
        className="flex items-center justify-center space-x-2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className={`w-3 h-3 rounded-full ${getConnectionStatusColor()}`}>
          {connectionStatus.includes('Connected') && (
            <motion.div
              className="w-full h-full rounded-full bg-green-400"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
        </div>
        <span className="text-sm text-white/80 font-medium">{connectionStatus}</span>
      </motion.div>

      {/* Main Status */}
      <motion.div
        className={`
          inline-block px-8 py-4 rounded-2xl backdrop-blur-lg border border-white/30
          bg-gradient-to-r ${getStatusColor()} shadow-2xl
        `}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        key={status}
      >
        <motion.h2
          className="text-2xl sm:text-3xl font-bold text-white drop-shadow-lg"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {status}
        </motion.h2>
      </motion.div>

      {/* Turn Indicator */}
      {!gameOver && (
        <motion.div
          className={`
            text-lg font-semibold
            ${isMyTurn ? 'text-green-300' : 'text-orange-300'}
          `}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {isMyTurn ? (
            <motion.div
              className="flex items-center justify-center space-x-2"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <span>🎯</span>
              <span>Make your move!</span>
            </motion.div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                ⏳
              </motion.span>
              <span>Waiting for opponent...</span>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}