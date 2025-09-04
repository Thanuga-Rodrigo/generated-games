import React from 'react';
import { WordData, LetterInput } from '../types/game';

interface WordDisplayProps {
  wordData: WordData;
  inputs: LetterInput[];
  onInputChange: (index: number, value: string) => void;
  isMyTurn: boolean;
  gameOver: boolean;
}

const WordDisplay: React.FC<WordDisplayProps> = ({
  wordData,
  inputs,
  onInputChange,
  isMyTurn,
  gameOver
}) => {
  const handleInputChange = (index: number, value: string) => {
    if (value.length <= 1 && /^[A-Za-z]*$/.test(value)) {
      onInputChange(index, value.toUpperCase());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && inputs[index].value === '') {
      // Move to previous input on backspace
      const prevIndex = inputs.findLastIndex((input, i) => i < index && !input.isRevealed);
      if (prevIndex !== -1) {
        const prevInput = document.getElementById(`letter-${prevIndex}`) as HTMLInputElement;
        prevInput?.focus();
      }
    } else if (e.key.length === 1 && /^[A-Za-z]$/.test(e.key)) {
      // Move to next input after typing
      setTimeout(() => {
        const nextIndex = inputs.findIndex((input, i) => i > index && !input.isRevealed);
        if (nextIndex !== -1) {
          const nextInput = document.getElementById(`letter-${nextIndex}`) as HTMLInputElement;
          nextInput?.focus();
        }
      }, 0);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
      {/* Category and Hint */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center bg-gradient-to-r from-purple-100 to-pink-100 px-6 py-2 rounded-full mb-4">
          <span className="text-purple-700 font-semibold text-lg">
            📚 {wordData.category}
          </span>
        </div>
        {wordData.hint && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
            <p className="text-blue-700 font-medium">
              💡 Hint: {wordData.hint}
            </p>
          </div>
        )}
      </div>

      {/* Word Letters */}
      <div className="flex flex-wrap justify-center gap-3 mb-6">
        {inputs.map((input, index) => (
          <div key={index} className="relative">
            {input.isRevealed ? (
              <div className={`
                w-16 h-16 flex items-center justify-center text-2xl font-bold rounded-xl border-2 transition-all duration-300
                ${input.isCorrect 
                  ? 'bg-gradient-to-br from-green-100 to-green-200 border-green-400 text-green-700 shadow-lg' 
                  : 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300 text-gray-600'
                }
              `}>
                {input.value}
              </div>
            ) : (
              <input
                id={`letter-${index}`}
                type="text"
                value={input.value}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                disabled={!isMyTurn || gameOver}
                className={`
                  w-16 h-16 text-center text-2xl font-bold rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-4
                  ${input.value === '' 
                    ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 focus:border-blue-400 focus:ring-blue-200' 
                    : input.isCorrect 
                      ? 'bg-gradient-to-br from-green-100 to-green-200 border-green-400 text-green-700 focus:ring-green-200 shadow-lg transform scale-105' 
                      : 'bg-gradient-to-br from-red-100 to-red-200 border-red-400 text-red-700 focus:ring-red-200 animate-shake'
                  }
                  ${!isMyTurn || gameOver ? 'cursor-not-allowed opacity-60' : 'hover:shadow-md hover:scale-105'}
                `}
                maxLength={1}
                autoComplete="off"
              />
            )}
            
            {/* Position indicator */}
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400 font-medium">
              {index + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600">Progress</span>
          <span className="text-sm font-medium text-gray-600">
            {inputs.filter(i => i.isCorrect).length} / {inputs.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(inputs.filter(i => i.isCorrect).length / inputs.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default WordDisplay;