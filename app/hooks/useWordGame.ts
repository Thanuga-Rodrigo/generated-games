import { useState, useCallback } from 'react';
import { WordData, LetterInput } from '../types/game';

const WORD_CATEGORIES = {
  easy: [
    { word: 'APPLE', category: 'Fruits', hint: 'Red or green fruit' },
    { word: 'HOUSE', category: 'Places', hint: 'Where you live' },
    { word: 'WATER', category: 'Nature', hint: 'Clear liquid' },
    { word: 'HAPPY', category: 'Emotions', hint: 'Feeling joyful' },
    { word: 'MUSIC', category: 'Arts', hint: 'Sounds and melodies' }
  ],
  medium: [
    { word: 'ELEPHANT', category: 'Animals', hint: 'Large gray mammal' },
    { word: 'RAINBOW', category: 'Nature', hint: 'Colorful arc in sky' },
    { word: 'KITCHEN', category: 'Places', hint: 'Where you cook' },
    { word: 'FREEDOM', category: 'Concepts', hint: 'State of being free' },
    { word: 'JOURNEY', category: 'Actions', hint: 'Long trip or travel' }
  ],
  hard: [
    { word: 'BUTTERFLY', category: 'Animals', hint: 'Colorful flying insect' },
    { word: 'ADVENTURE', category: 'Concepts', hint: 'Exciting experience' },
    { word: 'CHOCOLATE', category: 'Food', hint: 'Sweet brown treat' },
    { word: 'TELEPHONE', category: 'Technology', hint: 'Communication device' },
    { word: 'WONDERFUL', category: 'Adjectives', hint: 'Amazing or great' }
  ]
};

export const useWordGame = () => {
  const [currentInputs, setCurrentInputs] = useState<LetterInput[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [score, setScore] = useState(0);

  const generateRandomWord = useCallback((difficulty: 'easy' | 'medium' | 'hard'): WordData => {
    const words = WORD_CATEGORIES[difficulty];
    const randomWord = words[Math.floor(Math.random() * words.length)];
    const wordLength = randomWord.word.length;
    const numBlanks = Math.ceil(wordLength * 0.4); // 40% of letters are blanks
    const blanks: number[] = [];
    
    while (blanks.length < numBlanks) {
      const randomIndex = Math.floor(Math.random() * wordLength);
      if (!blanks.includes(randomIndex)) {
        blanks.push(randomIndex);
      }
    }
    
    return {
      ...randomWord,
      difficulty,
      blanks: blanks.sort((a, b) => a - b)
    };
  }, []);

  const initializeInputs = useCallback((word: WordData) => {
    const inputs: LetterInput[] = word.word.split('').map((letter, index) => ({
      index,
      value: word.blanks.includes(index) ? '' : letter,
      isCorrect: !word.blanks.includes(index),
      isRevealed: !word.blanks.includes(index)
    }));
    setCurrentInputs(inputs);
    setIsComplete(false);
  }, []);

  const updateInput = useCallback((index: number, value: string, correctWord: string) => {
    setCurrentInputs(prev => {
      const newInputs = [...prev];
      const upperValue = value.toUpperCase();
      newInputs[index] = {
        ...newInputs[index],
        value: upperValue,
        isCorrect: upperValue === correctWord[index]
      };
      
      // Check if word is complete
      const allFilled = newInputs.every(input => input.value !== '');
      const allCorrect = newInputs.every(input => input.isCorrect);
      
      if (allFilled && allCorrect) {
        setIsComplete(true);
        setScore(prev => prev + 10);
      }
      
      return newInputs;
    });
  }, []);

  const revealHint = useCallback((wordData: WordData) => {
    setCurrentInputs(prev => {
      const newInputs = [...prev];
      const emptyBlanks = newInputs.filter(input => !input.isRevealed && input.value === '');
      
      if (emptyBlanks.length > 0) {
        const randomBlank = emptyBlanks[Math.floor(Math.random() * emptyBlanks.length)];
        newInputs[randomBlank.index] = {
          ...randomBlank,
          value: wordData.word[randomBlank.index],
          isCorrect: true,
          isRevealed: true
        };
        setScore(prev => Math.max(0, prev - 2)); // Penalty for hint
      }
      
      return newInputs;
    });
  }, []);

  const resetGame = useCallback(() => {
    setCurrentInputs([]);
    setIsComplete(false);
    setScore(0);
  }, []);

  return {
    currentInputs,
    isComplete,
    score,
    generateRandomWord,
    initializeInputs,
    updateInput,
    revealHint,
    resetGame
  };
};