import React from 'react';
import { Player } from '../types/game';

interface PlayerInfoProps {
  players: Player[];
  currentTurn: string;
  playerUuid: string;
  gameOver: boolean;
  gameSessionUuid: string;
}

const PlayerInfo: React.FC<PlayerInfoProps> = ({
  players,
  currentTurn,
  playerUuid,
  gameOver,
  gameSessionUuid
}) => {
  const currentPlayer = players.find(p => p.uuid === playerUuid);
  const opponent = players.find(p => p.uuid !== playerUuid);
  
  if (!currentPlayer || !opponent) {
    return (
      <div className="text-center text-white/70 py-4">
        Loading player information...
      </div>
    );
  }
  
  return (
    <div className="mb-8">
      {/* Players Info */}
      <div className="flex justify-between items-center mb-6 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <img
              src={currentPlayer.profileImage || "/api/placeholder/80/80"}
              alt={currentPlayer.name}
              className="w-16 h-16 rounded-full border-4 border-blue-400 object-cover shadow-lg"
            />
            {currentTurn === currentPlayer.uuid && !gameOver && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full animate-pulse shadow-lg border-2 border-white"></div>
            )}
          </div>
          <div>
            <h3 className="font-bold text-xl text-white">{currentPlayer.name}</h3>
            <p className="text-blue-300 font-semibold text-sm">Score: {currentPlayer.score}</p>
            <p className="text-green-300 font-medium text-xs">👤 You</p>
          </div>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-white/80 mb-1">VS</div>
          <div className="text-xs text-white/50 bg-white/10 px-3 py-1 rounded-full">
            Room: {gameSessionUuid?.slice(-6)}
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <h3 className="font-bold text-xl text-white">{opponent.name}</h3>
            <p className="text-purple-300 font-semibold text-sm">Score: {opponent.score}</p>
            <p className="text-orange-300 font-medium text-xs">🤖 Opponent</p>
          </div>
          <div className="relative">
            <img
              src={opponent.profileImage || "/api/placeholder/80/80"}
              alt={opponent.name}
              className="w-16 h-16 rounded-full border-4 border-purple-400 object-cover shadow-lg"
            />
            {currentTurn === opponent.uuid && !gameOver && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full animate-pulse shadow-lg border-2 border-white"></div>
            )}
          </div>
        </div>
      </div>
      
      {/* Turn Indicator */}
      <div className="text-center">
        <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full font-bold text-lg transition-all duration-300 ${
          currentTurn === playerUuid
            ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg'
            : 'bg-gradient-to-r from-orange-400 to-red-400 text-white shadow-lg'
        }`}>
          {currentTurn === playerUuid ? (
            <>
              <span className="text-2xl animate-bounce">🎯</span>
              <span>Your Turn!</span>
            </>
          ) : (
            <>
              <span className="text-2xl animate-spin">⏳</span>
              <span>Waiting for {opponent.name}...</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlayerInfo;