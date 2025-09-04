import React from 'react';
import { GameStats as GameStatsType } from '../types/game';

interface GameStatsProps {
  stats: GameStatsType;
  timeLeft: number;
  round: number;
  maxRounds: number;
}

const GameStats: React.FC<GameStatsProps> = ({ stats, timeLeft, round, maxRounds }) => {
  const accuracy = stats.totalAttempts > 0 ? Math.round((stats.correctLetters / stats.totalAttempts) * 100) : 0;
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30 text-center">
        <div className="text-2xl font-bold text-white mb-1">{stats.score}</div>
        <div className="text-white/70 text-sm font-medium">Score</div>
      </div>
      
      <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30 text-center">
        <div className="text-2xl font-bold text-white mb-1">{stats.streak}</div>
        <div className="text-white/70 text-sm font-medium">Streak</div>
      </div>
      
      <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30 text-center">
        <div className="text-2xl font-bold text-white mb-1">{accuracy}%</div>
        <div className="text-white/70 text-sm font-medium">Accuracy</div>
      </div>
      
      <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30 text-center">
        <div className="text-2xl font-bold text-white mb-1">{round}/{maxRounds}</div>
        <div className="text-white/70 text-sm font-medium">Round</div>
      </div>
      
      {/* Timer */}
      <div className="col-span-2 md:col-span-4 bg-gradient-to-r from-orange-400/20 to-red-400/20 backdrop-blur-lg rounded-xl p-4 border border-orange-300/30">
        <div className="flex items-center justify-center space-x-3">
          <div className="text-3xl">⏰</div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${timeLeft <= 10 ? 'text-red-300 animate-pulse' : 'text-white'}`}>
              {timeLeft}s
            </div>
            <div className="text-white/70 text-sm font-medium">Time Left</div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-3 bg-white/20 rounded-full h-2 overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-linear ${
              timeLeft <= 10 ? 'bg-red-400' : timeLeft <= 30 ? 'bg-yellow-400' : 'bg-green-400'
            }`}
            style={{ width: `${(timeLeft / 60) * 100}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default GameStats;