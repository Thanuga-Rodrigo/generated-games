import { useState, useCallback } from 'react';
import { WordData, GameStats } from '../types/game';

const WORD_BANK = {
  easy: [
    { word: 'HELLO', hint: 'A greeting', category: 'Common', difficulty: 'easy' as const, blanks: [1, 3] },
    { word: 'WORLD', hint: 'Planet Earth', category: 'Common', difficulty: 'easy' as const, blanks: [1, 4] },
    { word: 'HAPPY', hint: 'Feeling joy', category: 'Emotion', difficulty: 'easy' as const, blanks: [1, 3] },
    { word: 'MUSIC', hint: 'Sound art', category: 'Art', difficulty: 'easy' as const, blanks: [1, 4] },
    { word: 'BEACH', hint: 'Sandy shore', category: 'Nature', difficulty: 'easy' as const, blanks: [1, 3] }
  ],
  medium: [
    { word: 'COMPUTER', hint: 'Electronic device', category: 'Technology', difficulty: 'medium' as const, blanks: [1, 3, 6] },
    { word: 'ELEPHANT', hint: 'Large mammal', category: 'Animals', difficulty: 'medium' as const, blanks: [1, 4, 6] },
    { word: 'RAINBOW', hint: 'Colorful arc', category: 'Nature', difficulty: 'medium' as const, blanks: [1, 3, 5] },
    { word: 'KITCHEN', hint: 'Cooking room', category: 'Home', difficulty: 'medium' as const, blanks: [1, 3, 5] },
    { word: 'FREEDOM', hint: 'Liberty', category: 'Abstract', difficulty: 'medium' as const, blanks: [1, 3, 5] }
  ],
  hard: [
    { word: 'BUTTERFLY', hint: 'Flying insect', category: 'Animals', difficulty: 'hard' as const, blanks: [1, 3, 5, 7] },
    { word: 'ADVENTURE', hint: 'Exciting journey', category: 'Abstract', difficulty: 'hard' as const, blanks: [1, 3, 5, 7] },
    { word: 'CHOCOLATE', hint: 'Sweet treat', category: 'Food', difficulty: 'hard' as const, blanks: [1, 3, 5, 7] },
    { word: 'TELEPHONE', hint: 'Communication device', category: 'Technology', difficulty: 'hard' as const, blanks: [1, 3, 5, 7] },
    { word: 'WONDERFUL', hint: 'Amazing', category: 'Abstract', difficulty: 'hard' as const, blanks: [1, 3, 5, 7] }
  ]
};

export const useWordGame = () => {
  const [stats, setStats] = useState<GameStats>({
    wordsCompleted: 0,
    correctLetters: 0,
    totalAttempts: 0,
    score: 0,
    streak: 0
  });

  const getRandomWord = useCallback((difficulty: 'easy' | 'medium' | 'hard'): WordData => {
    const words = WORD_BANK[difficulty];
    return words[Math.floor(Math.random() * words.length)];
  }, []);

  const createGameBoard = useCallback((word: string, blanks: number[]): string[] => {
    const board = word.split('');
    blanks.forEach(index => {
      if (index < board.length) {
        board[index] = '_';
      }
    });
    return board;
  }, []);

  const validateMove = useCallback((word: string, position: number, letter: string): boolean => {
    return word[position]?.toLowerCase() === letter.toLowerCase();
  }, []);

  const calculateScore = useCallback((isCorrect: boolean, difficulty: 'easy' | 'medium' | 'hard', timeBonus: number = 0): number => {
    if (!isCorrect) return 0;
    
    const basePoints = {
      easy: 10,
      medium: 20,
      hard: 30
    };
    
    return basePoints[difficulty] + timeBonus;
  }, []);

  const updateStats = useCallback((isCorrect: boolean, difficulty: 'easy' | 'medium' | 'hard', timeBonus: number = 0) => {
    setStats(prev => {
      const newScore = calculateScore(isCorrect, difficulty, timeBonus);
      return {
        ...prev,
        correctLetters: prev.correctLetters + (isCorrect ? 1 : 0),
        totalAttempts: prev.totalAttempts + 1,
        score: prev.score + newScore,
        streak: isCorrect ? prev.streak + 1 : 0
      };
    });
  }, [calculateScore]);

  const isWordComplete = useCallback((gameBoard: string[]): boolean => {
    return !gameBoard.includes('_');
  }, []);

  const getAIMove = useCallback((word: string, gameBoard: string[]): { position: number; letter: string } | null => {
    const blankPositions = gameBoard
      .map((letter, index) => letter === '_' ? index : -1)
      .filter(index => index !== -1);
    
    if (blankPositions.length === 0) return null;
    
    const randomPosition = blankPositions[Math.floor(Math.random() * blankPositions.length)];
    return {
      position: randomPosition,
      letter: word[randomPosition]
    };
  }, []);

  return {
    stats,
    getRandomWord,
    createGameBoard,
    validateMove,
    calculateScore,
    updateStats,
    isWordComplete,
    getAIMove,
    setStats
  };
};