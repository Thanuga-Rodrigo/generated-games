import React from 'react';
import { GameMode } from '../types/game';

interface GameStatusProps {
  winner: string | null;
  isDraw: boolean;
  isMyTurn: boolean;
  currentPlayerName?: string;
  gameOver: boolean;
  gameMode: GameMode;
}

const GameStatus: React.FC<GameStatusProps> = ({ 
  winner, 
  isDraw, 
  isMyTurn, 
  currentPlayerName, 
  gameOver,
  gameMode 
}) => {
  // Don't render anything if we're in menu mode
  if (gameMode === 'menu') {
    return null;
  }

  const getStatusContent = () => {
    if (winner) {
      return {
        text: gameMode === 'ai' 
          ? (winner === 'X' ? '🎉 You Win!' : '🤖 AI Wins!') 
          : `🎉 ${currentPlayerName} Wins!`,
        className: 'text-green-600 animate-bounce',
        bgClass: 'bg-gradient-to-r from-green-400/20 to-emerald-400/20'
      };
    }
    
    if (isDraw) {
      return {
        text: "🤝 It's a Draw!",
        className: 'text-yellow-600',
        bgClass: 'bg-gradient-to-r from-yellow-400/20 to-orange-400/20'
      };
    }
    
    if (gameOver) {
      return {
        text: "🎮 Game Over",
        className: 'text-gray-600',
        bgClass: 'bg-gradient-to-r from-gray-400/20 to-gray-500/20'
      };
    }
    
    if (gameMode === 'ai') {
      return {
        text: isMyTurn ? "🎯 Your Turn!" : "🤖 AI is thinking...",
        className: isMyTurn ? 'text-blue-600' : 'text-purple-600',
        bgClass: isMyTurn 
          ? 'bg-gradient-to-r from-blue-400/20 to-cyan-400/20' 
          : 'bg-gradient-to-r from-purple-400/20 to-pink-400/20'
      };
    }
    
    return {
      text: isMyTurn ? "🎯 Your Turn!" : `⏳ ${currentPlayerName}'s Turn`,
      className: isMyTurn ? 'text-blue-600' : 'text-orange-600',
      bgClass: isMyTurn 
        ? 'bg-gradient-to-r from-blue-400/20 to-cyan-400/20' 
        : 'bg-gradient-to-r from-orange-400/20 to-red-400/20'
    };
  };

  const { text, className, bgClass } = getStatusContent();

  return (
    <div className="text-center mb-8">
      <div className={`inline-block px-8 py-4 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg ${bgClass}`}>
        <div className={`text-3xl font-bold mb-2 ${className} drop-shadow-sm`}>
          {text}
        </div>
        
        {!gameOver && gameMode === 'multiplayer' && (
          <div className={`text-lg font-medium ${
            isMyTurn ? 'text-green-600' : 'text-gray-600'
          }`}>
            {isMyTurn ? '✨ Make your move!' : '⏰ Waiting for opponent...'}
          </div>
        )}
        
        {!gameOver && gameMode === 'ai' && !isMyTurn && (
          <div className="flex items-center justify-center space-x-2 text-purple-600">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-sm font-medium">Processing...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameStatus;