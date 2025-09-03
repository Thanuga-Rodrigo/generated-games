export interface Player {
  uuid: string;
  name: string;
  profileImage?: string;
}

export interface Room {
  gameSessionUuid: string;
  players: Player[];
  gameBoard: (string | null)[];
  currentTurn: string;
  winner: string | null;
  gameMode: 'multiplayer' | 'ai';
}

export interface GameState {
  board: (string | null)[];
  currentTurn: string;
  winner: string | null;
  gameOver: boolean;
  isMyTurn: boolean;
}

export interface SocketEvents {
  'join-game': { gameSessionUuid: string; playerUuid: string };
  'player-joined': { playerUuid: string };
  'make-move': {
    gameSessionUuid: string;
    playerUuid: string;
    position: number;
    gameBoard: (string | null)[];
    currentTurn: string;
  };
  'move-made': {
    playerUuid: string;
    position: number;
    gameBoard: (string | null)[];
    currentTurn: string;
  };
  'game-won': { gameSessionUuid: string; winner: string | null };
  'game-ended': { winner: string | null };
}

export type GameMode = 'menu' | 'multiplayer' | 'ai';

export type CellValue = 'X' | 'O' | null;

export type WinningLine = [number, number, number];