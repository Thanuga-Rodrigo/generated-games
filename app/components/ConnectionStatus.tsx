import React from 'react';

interface ConnectionStatusProps {
  status: string;
  gameSessionUuid?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ status, gameSessionUuid }) => {
  const getStatusConfig = () => {
    if (status.includes('Connected')) {
      return {
        bgClass: 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-400/30',
        textClass: 'text-green-700',
        iconClass: 'bg-green-500',
        icon: '✓'
      };
    }
    
    if (status.includes('Error') || status.includes('Disconnected')) {
      return {
        bgClass: 'bg-gradient-to-r from-red-500/20 to-rose-500/20 border-red-400/30',
        textClass: 'text-red-700',
        iconClass: 'bg-red-500',
        icon: '✕'
      };
    }
    
    return {
      bgClass: 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-400/30',
      textClass: 'text-yellow-700',
      iconClass: 'bg-yellow-500',
      icon: '⟳'
    };
  };

  const { bgClass, textClass, iconClass, icon } = getStatusConfig();

  return (
    <div className="text-center mb-6">
      <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full backdrop-blur-sm border ${bgClass} shadow-lg`}>
        <div className={`w-3 h-3 ${iconClass} rounded-full flex items-center justify-center`}>
          <span className="text-white text-xs font-bold">{icon}</span>
        </div>
        
        <div className="flex flex-col items-start">
          <span className={`font-semibold ${textClass}`}>{status}</span>
          {gameSessionUuid && (
            <span className="text-xs text-gray-600">
              Room: {gameSessionUuid.slice(-8).toUpperCase()}
            </span>
          )}
        </div>
        
        {status.includes('Connecting') && (
          <div className="flex space-x-1">
            <div className="w-1 h-1 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-1 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-1 bg-yellow-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionStatus;