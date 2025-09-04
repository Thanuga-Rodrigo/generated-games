export interface Player {
  uuid: string;
  name: string;
  profileImage?: string;
  position: { x: number; y: number };
  health: number;
  maxHealth: number;
  ammunition: number;
  maxAmmunition: number;
  score: number;
  kills: number;
  deaths: number;
  isAlive: boolean;
  weapon: WeaponType;
  lastShot: number;
  direction: number;
}

export interface Projectile {
  id: string;
  playerId: string;
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  damage: number;
  createdAt: number;
  isActive: boolean;
}

export interface Obstacle {
  id: string;
  type: 'wall' | 'cover' | 'destructible';
  position: { x: number; y: number };
  width: number;
  height: number;
  health?: number;
  maxHealth?: number;
  isDestructible?: boolean;
}

export interface GameRoom {
  gameSessionUuid: string;
  players: Player[];
  projectiles: Projectile[];
  gameState: GameState;
  winner: string | null;
  gameMode: 'multiplayer' | 'ai';
  startTime: number;
  endTime?: number;
  maxPlayers: number;
}

export interface GameState {
  status: 'waiting' | 'playing' | 'ended';
  currentTurn?: string;
  timeRemaining: number;
  roundNumber: number;
}

export interface WeaponType {
  name: string;
  damage: number;
  fireRate: number;
  range: number;
  ammoConsumption: number;
}

export interface GameStats {
  totalKills: number;
  totalDeaths: number;
  accuracy: number;
  shotsFired: number;
  shotsHit: number;
  survivalTime: number;
}

export interface AIPlayer extends Player {
  difficulty: 'easy' | 'medium' | 'hard';
  targetPlayer?: string;
  lastAction: number;
  behaviorState: 'patrol' | 'chase' | 'attack' | 'retreat';
}

export interface GameControls {
  moveUp: boolean;
  moveDown: boolean;
  moveLeft: boolean;
  moveRight: boolean;
  shoot: boolean;
  reload: boolean;
}

export interface PowerUp {
  id: string;
  type: 'health' | 'ammo' | 'weapon' | 'shield' | 'damage' | 'speed';
  position: { x: number; y: number };
  value: number;
  duration?: number;
  collected: boolean;
  isActive: boolean;
}

export interface GameEventData {
  playerId?: string;
  targetId?: string;
  position?: { x: number; y: number };
  damage?: number;
  powerUpType?: string;
  [key: string]: unknown;
}

export interface GameEvent {
  type: 'player-hit' | 'player-killed' | 'projectile-fired' | 'powerup-collected' | 'game-ended';
  playerId: string;
  targetId?: string;
  data?: GameEventData;
  timestamp: number;
}