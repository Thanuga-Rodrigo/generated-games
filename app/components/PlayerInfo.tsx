import React from 'react';
import { Player } from '../types/game';

interface PlayerInfoProps {
  player: Player;
  isCurrentTurn: boolean;
  isYou?: boolean;
  score?: number;
}

const PlayerInfo: React.FC<PlayerInfoProps> = ({ player, isCurrentTurn, isYou, score }) => {
  return (
    <div className={`bg-white/10 backdrop-blur-lg rounded-xl p-4 border transition-all duration-300 ${
      isCurrentTurn 
        ? 'border-yellow-400 shadow-lg shadow-yellow-400/25 scale-105' 
        : 'border-white/20'
    }`}>
      <div className="flex items-center space-x-4">
        <div className="relative">
          <img
            src={player.profileImage || "/api/placeholder/64/64"}
            alt={player.name}
            className={`w-16 h-16 rounded-full border-4 object-cover transition-all duration-300 ${
              player.symbol === 'X' ? 'border-blue-500' : 'border-red-500'
            }`}
          />
          {isCurrentTurn && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full animate-pulse border-2 border-white"></div>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-lg text-white">{player.name}</h3>
            {isYou && (
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                YOU
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2 mt-1">
            <span className={`font-semibold ${
              player.symbol === 'X' ? 'text-blue-400' : 'text-red-400'
            }`}>
              Player {player.symbol}
            </span>
            {score !== undefined && (
              <span className="text-white/70 text-sm">Score: {score}</span>
            )}
          </div>
          
          {isCurrentTurn && (
            <div className="text-yellow-400 text-sm font-medium mt-1 animate-pulse">
              🎯 Your Turn
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerInfo;