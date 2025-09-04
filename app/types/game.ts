export interface Player {
  uuid: string;
  name: string;
  profileImage?: string;
  score: number;
  isReady: boolean;
}

export interface WordData {
  word: string;
  hint: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  blanks: number[];
}

export interface GameRoom {
  gameSessionUuid: string;
  players: Player[];
  currentTurn: string;
  gameBoard: string[];
  currentWord: WordData;
  winner: string | null;
  gameStatus: 'waiting' | 'playing' | 'finished';
  round: number;
  maxRounds: number;
  timeLeft: number;
}

export interface GameMove {
  playerUuid: string;
  position: number;
  letter: string;
  isCorrect: boolean;
}

export interface GameStats {
  wordsCompleted: number;
  correctLetters: number;
  totalAttempts: number;
  score: number;
  streak: number;
}

export type GameMode = 'multiplayer' | 'ai';

export type GameDifficulty = 'easy' | 'medium' | 'hard';