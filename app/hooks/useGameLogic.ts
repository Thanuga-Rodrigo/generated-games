import { useState, useCallback } from 'react';
import { GameState, AIMove } from '../types/game';

export const useGameLogic = () => {
  const calculateWinner = useCallback((squares: (string | null)[]): string | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  }, []);

  const isDraw = useCallback((squares: (string | null)[]): boolean => {
    return squares.every(square => square !== null) && !calculateWinner(squares);
  }, [calculateWinner]);

  const getAvailableMoves = useCallback((squares: (string | null)[]): number[] => {
    return squares.map((square, index) => square === null ? index : null)
                  .filter(val => val !== null) as number[];
  }, []);

  const minimax = useCallback((squares: (string | null)[], depth: number, isMaximizing: boolean): number => {
    const winner = calculateWinner(squares);
    
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (isDraw(squares)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }, [calculateWinner, isDraw]);

  const getBestMove = useCallback((squares: (string | null)[]): number => {
    let bestScore = -Infinity;
    let bestMove = 0;

    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O';
        const score = minimax(squares, 0, false);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  }, [minimax]);

  return {
    calculateWinner,
    isDraw,
    getAvailableMoves,
    getBestMove
  };
};