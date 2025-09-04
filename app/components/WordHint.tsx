import React from 'react';
import { WordData } from '../types/game';

interface WordHintProps {
  wordData: WordData;
  showHint: boolean;
  onToggleHint: () => void;
}

const WordHint: React.FC<WordHintProps> = ({ wordData, showHint, onToggleHint }) => {
  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      'Common': '💬',
      'Emotion': '😊',
      'Art': '🎨',
      'Nature': '🌿',
      'Technology': '💻',
      'Animals': '🐾',
      'Home': '🏠',
      'Abstract': '💭',
      'Food': '🍽️'
    };
    return icons[category] || '📝';
  };
  
  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      'easy': 'from-green-400 to-emerald-500',
      'medium': 'from-yellow-400 to-orange-500',
      'hard': 'from-red-400 to-pink-500'
    };
    return colors[difficulty as keyof typeof colors] || 'from-gray-400 to-gray-500';
  };
  
  return (
    <div className="mb-8 space-y-4">
      {/* Category and Difficulty */}
      <div className="flex justify-center space-x-4">
        <div className="bg-white/20 backdrop-blur-lg rounded-xl px-4 py-2 border border-white/30">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getCategoryIcon(wordData.category)}</span>
            <span className="text-white font-semibold">{wordData.category}</span>
          </div>
        </div>
        
        <div className={`bg-gradient-to-r ${getDifficultyColor(wordData.difficulty)} rounded-xl px-4 py-2 shadow-lg`}>
          <div className="flex items-center space-x-2">
            <span className="text-white font-bold capitalize">{wordData.difficulty}</span>
            <span className="text-white text-sm">({wordData.word.length} letters)</span>
          </div>
        </div>
      </div>
      
      {/* Hint Section */}
      <div className="text-center">
        <button
          onClick={onToggleHint}
          className="bg-white/20 hover:bg-white/30 backdrop-blur-lg rounded-xl px-6 py-3 border border-white/30 transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{showHint ? '🙈' : '💡'}</span>
            <span className="text-white font-semibold">
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </span>
          </div>
        </button>
        
        {showHint && (
          <div className="mt-4 bg-gradient-to-r from-blue-400/20 to-purple-400/20 backdrop-blur-lg rounded-xl p-6 border border-blue-300/30 animate-fadeIn">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <span className="text-3xl">💭</span>
              <h3 className="text-white font-bold text-lg">Hint</h3>
            </div>
            <p className="text-white/90 text-xl font-medium">{wordData.hint}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordHint;