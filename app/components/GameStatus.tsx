import React from 'react';

interface GameStatusProps {
  status: string;
  winner?: string | null;
  isDraw?: boolean;
  isMyTurn?: boolean;
}

const GameStatus: React.FC<GameStatusProps> = ({ status, winner, isDraw, isMyTurn }) => {
  const getStatusClass = () => {
    if (winner) {
      return "bg-gradient-to-r from-green-500 to-emerald-500 text-white animate-bounce";
    }
    if (isDraw) {
      return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white";
    }
    if (isMyTurn) {
      return "bg-gradient-to-r from-blue-500 to-purple-500 text-white animate-pulse";
    }
    return "bg-gradient-to-r from-gray-500 to-gray-600 text-white";
  };

  const getIcon = () => {
    if (winner) return "🎉";
    if (isDraw) return "🤝";
    if (isMyTurn) return "🎯";
    return "⏳";
  };

  return (
    <div className="text-center mb-6">
      <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full font-bold text-lg shadow-lg transition-all duration-300 ${getStatusClass()}`}>
        <span className="text-2xl">{getIcon()}</span>
        <span>{status}</span>
      </div>
    </div>
  );
};

export default GameStatus;