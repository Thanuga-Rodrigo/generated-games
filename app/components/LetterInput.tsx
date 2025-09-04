import React, { useState } from 'react';

interface LetterInputProps {
  onSubmit: (letter: string) => void;
  selectedPosition: number | null;
  isMyTurn: boolean;
  gameOver: boolean;
}

const LetterInput: React.FC<LetterInputProps> = ({
  onSubmit,
  selectedPosition,
  isMyTurn,
  gameOver
}) => {
  const [inputLetter, setInputLetter] = useState('');
  
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  
  const handleLetterClick = (letter: string) => {
    if (!isMyTurn || gameOver || selectedPosition === null) return;
    
    setInputLetter(letter);
    onSubmit(letter);
    setInputLetter('');
  };
  
  const handleKeyboardInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputLetter && selectedPosition !== null) {
      onSubmit(inputLetter.toUpperCase());
      setInputLetter('');
    }
  };
  
  if (selectedPosition === null) {
    return (
      <div className="text-center py-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 inline-block">
          <p className="text-white/70 text-lg">👆 Select a blank space to fill in a letter</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Text Input */}
      <div className="flex justify-center">
        <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 border border-white/30">
          <input
            type="text"
            value={inputLetter}
            onChange={(e) => setInputLetter(e.target.value.toUpperCase().slice(0, 1))}
            onKeyDown={handleKeyboardInput}
            placeholder="Type a letter..."
            className="w-32 h-12 text-center text-2xl font-bold bg-white/90 rounded-lg border-2 border-white/50 focus:border-blue-400 focus:outline-none transition-all duration-200"
            disabled={!isMyTurn || gameOver}
            maxLength={1}
          />
        </div>
      </div>
      
      {/* Virtual Keyboard */}
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
        <h3 className="text-white text-center mb-4 font-semibold">Virtual Keyboard</h3>
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 max-w-4xl mx-auto">
          {alphabet.map((letter) => (
            <button
              key={letter}
              onClick={() => handleLetterClick(letter)}
              disabled={!isMyTurn || gameOver || selectedPosition === null}
              className={`
                h-12 w-12 rounded-lg font-bold text-lg transition-all duration-200 transform
                ${
                  isMyTurn && !gameOver && selectedPosition !== null
                    ? 'bg-white/80 text-gray-800 hover:bg-white hover:scale-105 shadow-md hover:shadow-lg cursor-pointer'
                    : 'bg-gray-400/50 text-gray-600 cursor-not-allowed'
                }
              `}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LetterInput;