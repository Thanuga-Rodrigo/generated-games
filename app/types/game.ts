export interface Player {
  uuid: string;
  name: string;
  profileImage?: string;
  symbol: 'X' | 'O';
  score: number;
}

export interface GameRoom {
  gameSessionUuid: string;
  players: Player[];
  gameBoard: (string | null)[];
  currentTurn: string;
  winner: string | null;
  gameMode: 'multiplayer' | 'ai';
  status: 'waiting' | 'playing' | 'finished';
  createdAt: string;
}

export interface GameState {
  board: (string | null)[];
  currentTurn: string;
  winner: string | null;
  gameOver: boolean;
  isMyTurn: boolean;
  isDraw: boolean;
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

export interface AIMove {
  position: number;
  score: number;
}

export interface GameStats {
  wins: number;
  losses: number;
  draws: number;
  totalGames: number;
  winRate: number;
}