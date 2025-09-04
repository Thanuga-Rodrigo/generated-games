import React from 'react';
import { Player } from '../types/game';

interface GameHeaderProps {
  players: Player[];
  currentTurn: string;
  playerUuid: string;
  timeRemaining: number;
  round: number;
  maxRounds: number;
  gameOver: boolean;
  winner: string | null;
  connectionStatus: string;
}

const GameHeader: React.FC<GameHeaderProps> = ({
  players,
  currentTurn,
  playerUuid,
  timeRemaining,
  round,
  maxRounds,
  gameOver,
  winner,
  connectionStatus
}) => {
  const currentPlayer = players.find(p => p.uuid === playerUuid);
  const opponent = players.find(p => p.uuid !== playerUuid);
  const isMyTurn = currentTurn === playerUuid;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusMessage = () => {
    if (gameOver) {
      if (winner) {
        const winnerPlayer = players.find(p => p.uuid === winner);
        return winner === playerUuid ? '🎉 You Won!' : `🏆 ${winnerPlayer?.name} Wins!`;
      }
      return '🤝 Game Draw!';
    }
    return isMyTurn ? '🎯 Your Turn!' : `⏳ ${opponent?.name}'s Turn`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Connection Status */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 border-b border-gray-100">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              🔤 Word Fill Challenge
            </h1>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              connectionStatus.includes('Connected') 
                ? 'bg-green-100 text-green-700 border border-green-200'
                : connectionStatus.includes('Error') || connectionStatus.includes('Disconnected')
                  ? 'bg-red-100 text-red-700 border border-red-200'
                  : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
            }`}>
              {connectionStatus}
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Round Counter */}
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200">
              <span className="text-gray-600 text-sm font-medium">
                Round {round} of {maxRounds}
              </span>
            </div>
            
            {/* Timer */}
            <div className={`px-4 py-2 rounded-xl shadow-sm border font-bold ${
              timeRemaining <= 10 
                ? 'bg-red-100 text-red-700 border-red-200 animate-pulse' 
                : timeRemaining <= 30
                  ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                  : 'bg-green-100 text-green-700 border-green-200'
            }`}>
              ⏱️ {formatTime(timeRemaining)}
            </div>
          </div>
        </div>
      </div>

      {/* Players Section */}
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          {/* Player 1 */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <img
                src={currentPlayer?.profileImage || '/placeholder.svg?height=60&width=60'}
                alt={currentPlayer?.name}
                className={`w-15 h-15 rounded-full border-4 object-cover transition-all duration-300 ${
                  currentTurn === currentPlayer?.uuid && !gameOver
                    ? 'border-blue-500 shadow-lg scale-110'
                    : 'border-gray-300'
                }`}
              />
              {currentTurn === currentPlayer?.uuid && !gameOver && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse border-2 border-white" />
              )}
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">{currentPlayer?.name}</h3>
              <div className="flex items-center space-x-2">
                <span className="text-blue-600 font-semibold text-sm">👤 You</span>
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                  🏆 {currentPlayer?.score} pts
                </span>
              </div>
            </div>
          </div>

          {/* VS Indicator */}
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-400 mb-2">VS</div>
            <div className="text-lg font-bold text-gray-700">
              {getStatusMessage()}
            </div>
          </div>

          {/* Player 2 */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <h3 className="font-bold text-lg text-gray-800">{opponent?.name}</h3>
              <div className="flex items-center justify-end space-x-2">
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
                  🏆 {opponent?.score} pts
                </span>
                <span className="text-purple-600 font-semibold text-sm">🤖 Opponent</span>
              </div>
            </div>
            <div className="relative">
              <img
                src={opponent?.profileImage || '/placeholder.svg?height=60&width=60'}
                alt={opponent?.name}
                className={`w-15 h-15 rounded-full border-4 object-cover transition-all duration-300 ${
                  currentTurn === opponent?.uuid && !gameOver
                    ? 'border-purple-500 shadow-lg scale-110'
                    : 'border-gray-300'
                }`}
              />
              {currentTurn === opponent?.uuid && !gameOver && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse border-2 border-white" />
              )}
            </div>
          </div>
        </div>

        {/* Game Status Bar */}
        <div className={`text-center py-4 px-6 rounded-xl border-2 transition-all duration-300 ${
          gameOver
            ? winner === playerUuid
              ? 'bg-green-50 border-green-200 text-green-700'
              : winner
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-yellow-50 border-yellow-200 text-yellow-700'
            : isMyTurn
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-gray-50 border-gray-200 text-gray-700'
        }`}>
          <div className="text-xl font-bold">
            {getStatusMessage()}
          </div>
          {!gameOver && (
            <div className="text-sm mt-1 opacity-75">
              {isMyTurn ? 'Fill in the missing letters!' : 'Wait for your opponent to play...'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameHeader;