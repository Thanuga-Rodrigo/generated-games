"use client";

import { useState, useCallback } from 'react';
import { AIMove } from '../types/game';

export const useGameLogic = () => {
  const [gameStats, setGameStats] = useState({
    wins: 0,
    losses: 0,
    draws: 0,
    totalGames: 0,
    winRate: 0
  });

  const calculateWinner = useCallback((squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
      [0, 4, 8], [2, 4, 6] // Diagonals
    ];

    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: lines[i] };
      }
    }
    return { winner: null, line: null };
  }, []);

  const isDraw = useCallback((squares: (string | null)[]) => {
    return squares.every(square => square !== null) && !calculateWinner(squares).winner;
  }, [calculateWinner]);

  const getAvailableMoves = useCallback((squares: (string | null)[]) => {
    return squares.map((square, index) => square === null ? index : null)
                  .filter(val => val !== null) as number[];
  }, []);

  const minimax = useCallback((squares: (string | null)[], depth: number, isMaximizing: boolean, alpha: number = -Infinity, beta: number = Infinity): number => {
    const result = calculateWinner(squares);
    
    if (result.winner === 'O') return 10 - depth; // AI wins
    if (result.winner === 'X') return depth - 10; // Human wins
    if (isDraw(squares)) return 0; // Draw

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (let i = 0; i < squares.length; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const evaluation = minimax(squares, depth + 1, false, alpha, beta);
          squares[i] = null;
          maxEval = Math.max(maxEval, evaluation);
          alpha = Math.max(alpha, evaluation);
          if (beta <= alpha) break; // Alpha-beta pruning
        }
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (let i = 0; i < squares.length; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          const evaluation = minimax(squares, depth + 1, true, alpha, beta);
          squares[i] = null;
          minEval = Math.min(minEval, evaluation);
          beta = Math.min(beta, evaluation);
          if (beta <= alpha) break; // Alpha-beta pruning
        }
      }
      return minEval;
    }
  }, [calculateWinner, isDraw]);

  const getBestMove = useCallback((squares: (string | null)[]): AIMove => {
    let bestMove = -1;
    let bestValue = -Infinity;
    const availableMoves = getAvailableMoves(squares);

    // If it's the first move, choose center or corner for better strategy
    if (availableMoves.length === 9) {
      const strategicMoves = [4, 0, 2, 6, 8]; // Center first, then corners
      return { position: strategicMoves[0], score: 0 };
    }

    for (let i = 0; i < squares.length; i++) {
      if (squares[i] === null) {
        squares[i] = 'O';
        const moveValue = minimax(squares, 0, false);
        squares[i] = null;

        if (moveValue > bestValue) {
          bestMove = i;
          bestValue = moveValue;
        }
      }
    }

    return { position: bestMove, score: bestValue };
  }, [minimax, getAvailableMoves]);

  const updateStats = useCallback((result: 'win' | 'loss' | 'draw') => {
    setGameStats(prev => {
      const newStats = {
        ...prev,
        totalGames: prev.totalGames + 1,
        wins: result === 'win' ? prev.wins + 1 : prev.wins,
        losses: result === 'loss' ? prev.losses + 1 : prev.losses,
        draws: result === 'draw' ? prev.draws + 1 : prev.draws
      };
      
      newStats.winRate = newStats.totalGames > 0 
        ? Math.round((newStats.wins / newStats.totalGames) * 100) 
        : 0;
      
      return newStats;
    });
  }, []);

  const resetStats = useCallback(() => {
    setGameStats({
      wins: 0,
      losses: 0,
      draws: 0,
      totalGames: 0,
      winRate: 0
    });
  }, []);

  return {
    calculateWinner,
    isDraw,
    getBestMove,
    getAvailableMoves,
    gameStats,
    updateStats,
    resetStats
  };
};