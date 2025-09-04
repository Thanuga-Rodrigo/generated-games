export interface Player {
  uuid: string;
  name: string;
  profileImage?: string;
  score: number;
  isReady: boolean;
}

export interface WordData {
  word: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hint?: string;
  blanks: number[];
}

export interface GameState {
  currentWord: WordData;
  playerAnswers: { [playerUuid: string]: string[] };
  currentTurn: string;
  gamePhase: 'waiting' | 'playing' | 'completed';
  winner: string | null;
  timeRemaining: number;
  round: number;
  maxRounds: number;
}

export interface Room {
  gameSessionUuid: string;
  players: Player[];
  gameState: GameState;
  createdAt: string;
  gameMode: 'multiplayer' | 'ai';
}

export interface LetterInput {
  index: number;
  value: string;
  isCorrect: boolean;
  isRevealed: boolean;
}

export interface GameStats {
  wordsCompleted: number;
  accuracy: number;
  averageTime: number;
  streak: number;
}