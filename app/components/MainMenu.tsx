"use client";

import { motion } from 'framer-motion';
import { useState } from 'react';

interface MainMenuProps {
  onSelectMode: (mode: 'multiplayer' | 'ai') => void;
}

export default function MainMenu({ onSelectMode }: MainMenuProps) {
  const [selectedMode, setSelectedMode] = useState<'multiplayer' | 'ai' | null>(null);

  const handleModeSelect = (mode: 'multiplayer' | 'ai') => {
    setSelectedMode(mode);
    setTimeout(() => onSelectMode(mode), 300);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <motion.div
        className="max-w-2xl w-full text-center"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        {/* Title */}
        <motion.h1
          className="text-6xl sm:text-7xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8, type: 'spring' }}
        >
          Tic-Tac-Toe
        </motion.h1>
        
        <motion.p
          className="text-xl text-white/80 mb-12 font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          Choose your battle mode
        </motion.p>

        {/* Game Mode Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Multiplayer Mode */}
          <motion.div
            className={`
              relative p-8 rounded-3xl backdrop-blur-lg border-2 cursor-pointer transition-all duration-300
              ${
                selectedMode === 'multiplayer'
                  ? 'bg-gradient-to-br from-blue-500/30 to-purple-500/30 border-blue-400 shadow-2xl scale-105'
                  : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/40 hover:scale-105'
              }
            `}
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleModeSelect('multiplayer')}
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ rotate: selectedMode === 'multiplayer' ? 360 : 0 }}
              transition={{ duration: 0.5 }}
            >
              🌐
            </motion.div>
            <h3 className="text-2xl font-bold text-white mb-3">Multiplayer</h3>
            <p className="text-white/70 text-lg leading-relaxed">
              Challenge players from around the world in real-time battles
            </p>
            
            <div className="mt-6 flex items-center justify-center space-x-2 text-sm text-white/60">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Online Players</span>
            </div>
          </motion.div>

          {/* AI Mode */}
          <motion.div
            className={`
              relative p-8 rounded-3xl backdrop-blur-lg border-2 cursor-pointer transition-all duration-300
              ${
                selectedMode === 'ai'
                  ? 'bg-gradient-to-br from-red-500/30 to-orange-500/30 border-red-400 shadow-2xl scale-105'
                  : 'bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/40 hover:scale-105'
              }
            `}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleModeSelect('ai')}
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ 
                scale: selectedMode === 'ai' ? [1, 1.2, 1] : 1,
                rotate: selectedMode === 'ai' ? 360 : 0 
              }}
              transition={{ duration: 0.5 }}
            >
              🤖
            </motion.div>
            <h3 className="text-2xl font-bold text-white mb-3">VS AI</h3>
            <p className="text-white/70 text-lg leading-relaxed">
              Test your skills against our intelligent AI opponent
            </p>
            
            <div className="mt-6 flex items-center justify-center space-x-2 text-sm text-white/60">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
              <span>Smart AI</span>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          className="mt-12 text-white/50 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          Select a mode to start playing
        </motion.div>
      </motion.div>
    </div>
  );
}