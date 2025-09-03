import React from 'react';
import { Player } from '../types/game';

interface PlayerCardProps {
  player: Player;
  isCurrentTurn: boolean;
  isCurrentUser: boolean;
  position: 'left' | 'right';
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, isCurrentTurn, isCurrentUser, position }) => {
  return (
    <div className={`flex items-center space-x-4 ${position === 'right' ? 'flex-row-reverse space-x-reverse' : ''}`}>
      <div className="relative">
        <div className={`
          w-20 h-20 rounded-full border-4 overflow-hidden transition-all duration-300
          ${player.symbol === 'X' 
            ? 'border-blue-500 shadow-blue-500/30' 
            : 'border-red-500 shadow-red-500/30'
          }
          ${isCurrentTurn ? 'shadow-lg animate-pulse' : 'shadow-md'}
        `}>
          <img
            src={player.profileImage || `/api/placeholder/80/80`}
            alt={player.name}
            className="w-full h-full object-cover"
          />
        </div>
        {isCurrentTurn && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center animate-bounce">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
        )}
      </div>
      
      <div className={`${position === 'right' ? 'text-right' : 'text-left'}`}>
        <h3 className="font-bold text-xl text-white drop-shadow-lg">{player.name}</h3>
        <p className={`font-semibold text-lg ${
          player.symbol === 'X' ? 'text-blue-300' : 'text-red-300'
        }`}>
          Player {player.symbol}
        </p>
        {isCurrentUser && (
          <p className="text-sm text-green-300 font-medium flex items-center gap-1">
            <span>👤</span> You
          </p>
        )}
        <div className="text-sm text-white/80 mt-1">
          Score: {player.score}
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;