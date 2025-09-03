import React from 'react';

interface GameStatusProps {
  winner: string | null;
  isDraw: boolean;
  isMyTurn: boolean;
  currentPlayerName?: string;
  gameOver: boolean;
  connectionStatus: string;
}

const GameStatus: React.FC<GameStatusProps> = ({ 
  winner, 
  isDraw, 
  isMyTurn, 
  currentPlayerName, 
  gameOver,
  connectionStatus 
}) => {
  const getStatusMessage = () => {
    if (winner) {
      return `🎉 ${currentPlayerName} Wins!`;
    }
    if (isDraw) {
      return "🤝 It's a Draw!";
    }
    if (gameOver) {
      return "🎮 Game Over";
    }
    return isMyTurn ? "🎯 Your Turn!" : `⏳ Waiting for ${currentPlayerName}...`;
  };

  const getStatusColor = () => {
    if (winner) return 'text-green-300';
    if (isDraw) return 'text-yellow-300';
    if (isMyTurn) return 'text-blue-300';
    return 'text-orange-300';
  };

  return (
    <div className="text-center mb-8">
      {/* Connection Status */}
      <div className="mb-4">
        <div className={`
          text-sm px-4 py-2 rounded-full inline-block backdrop-blur-sm border border-white/20
          ${connectionStatus.includes('Connected')
            ? 'bg-green-500/20 text-green-300 border-green-500/30'
            : connectionStatus.includes('Error') || connectionStatus.includes('Disconnected')
            ? 'bg-red-500/20 text-red-300 border-red-500/30'
            : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
          }
        `}>
          {connectionStatus}
        </div>
      </div>

      {/* Main Status */}
      <div className={`text-3xl font-bold mb-4 ${getStatusColor()} drop-shadow-lg`}>
        {getStatusMessage()}
      </div>
      
      {/* Turn Indicator */}
      {!gameOver && (
        <div className={`text-lg font-medium ${
          isMyTurn ? 'text-green-300' : 'text-orange-300'
        } animate-pulse`}>
          {isMyTurn ? '🎯 Make your move!' : '⏳ Wait for opponent...'}
        </div>
      )}

      {/* Game Over Actions */}
      {gameOver && (
        <div className="mt-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 inline-block">
            <div className="text-xl font-semibold mb-4">
              {winner ? (
                <span className="text-green-300">🎉 Game Complete!</span>
              ) : (
                <span className="text-yellow-300">🤝 Well Played!</span>
              )}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
            >
              🔄 Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameStatus;