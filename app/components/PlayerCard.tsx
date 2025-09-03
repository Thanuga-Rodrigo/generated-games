import React from 'react';
import { Player } from '../types/game';

interface PlayerCardProps {
  player: Player;
  symbol: 'X' | 'O';
  isCurrentTurn: boolean;
  isCurrentPlayer: boolean;
  score?: number;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ 
  player, 
  symbol, 
  isCurrentTurn, 
  isCurrentPlayer,
  score = 0 
}) => {
  return (
    <div className={`relative p-6 rounded-2xl transition-all duration-300 ${
      isCurrentTurn 
        ? 'bg-gradient-to-br from-white to-purple-50 shadow-2xl scale-105 border-2 border-purple-300' 
        : 'bg-white/80 backdrop-blur-sm shadow-lg border border-white/50'
    }`}>
      {/* Turn indicator glow */}
      {isCurrentTurn && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-400/30 to-pink-400/30 rounded-2xl blur-lg -z-10 animate-pulse" />
      )}
      
      <div className="flex items-center space-x-4">
        <div className="relative">
          <img
            src={player.profileImage || "/placeholder.svg?height=80&width=80"}
            alt={player.name}
            className={`w-16 h-16 rounded-full object-cover border-4 transition-all duration-300 ${
              symbol === 'X' ? 'border-blue-400' : 'border-red-400'
            } ${isCurrentTurn ? 'shadow-lg scale-110' : 'shadow-md'}`}
          />
          
          {/* Active turn pulse */}
          {isCurrentTurn && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-green-400 to-green-500 rounded-full animate-ping" />
          )}
          
          {/* Symbol badge */}
          <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg ${
            symbol === 'X' 
              ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
              : 'bg-gradient-to-r from-red-500 to-red-600'
          }`}>
            {symbol}
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-xl text-gray-800">{player.name}</h3>
            {isCurrentPlayer && (
              <span className="px-2 py-1 bg-gradient-to-r from-green-400 to-green-500 text-white text-xs font-semibold rounded-full">
                YOU
              </span>
            )}
          </div>
          
          <p className={`font-semibold ${
            symbol === 'X' ? 'text-blue-600' : 'text-red-600'
          }`}>
            Player {symbol}
          </p>
          
          <div className="flex items-center space-x-4 mt-2">
            <div className="text-sm text-gray-600">
              Score: <span className="font-semibold text-gray-800">{score}</span>
            </div>
            
            {isCurrentTurn && (
              <div className="flex items-center space-x-1 text-green-600 text-sm font-medium">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span>Active</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;