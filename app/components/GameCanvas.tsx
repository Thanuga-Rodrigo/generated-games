import React, { useRef, useEffect, useCallback } from 'react';
import { Player, Projectile, PowerUp, Obstacle } from '../types';

interface GameCanvasProps {
  players: Player[];
  projectiles: Projectile[];
  powerUps: PowerUp[];
  obstacles: Obstacle[];
  currentPlayer: Player;
  mapWidth: number;
  mapHeight: number;
  onPlayerMove: (position: { x: number; y: number }, direction: number) => void;
  onPlayerShoot: (direction: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({
  players,
  projectiles,
  powerUps,
  obstacles,
  currentPlayer,
  mapWidth,
  mapHeight,
  onPlayerMove,
  onPlayerShoot
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysPressed = useRef<Set<string>>(new Set());
  const mousePosition = useRef({ x: 0, y: 0 });
  const lastMoveTime = useRef(0);

  const drawPlayer = useCallback((ctx: CanvasRenderingContext2D, player: Player) => {
    const { x, y } = player.position;
    
    // Player body
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(player.direction);
    
    // Health bar background
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(-20, -35, 40, 6);
    
    // Health bar
    const healthPercent = player.health / player.maxHealth;
    ctx.fillStyle = healthPercent > 0.6 ? '#44ff44' : healthPercent > 0.3 ? '#ffff44' : '#ff4444';
    ctx.fillRect(-20, -35, 40 * healthPercent, 6);
    
    // Player circle
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fillStyle = player.uuid === currentPlayer.uuid ? '#4f46e5' : player.isAlive ? '#ef4444' : '#6b7280';
    ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Direction indicator
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Weapon
    ctx.fillStyle = '#374151';
    ctx.fillRect(15, -2, 12, 4);
    
    ctx.restore();
    
    // Player name
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(player.name, x, y + 35);
    
    // Score
    ctx.fillStyle = '#6b7280';
    ctx.font = '10px Arial';
    ctx.fillText(`${player.kills}/${player.deaths}`, x, y + 48);
  }, [currentPlayer.uuid]);

  const drawProjectile = useCallback((ctx: CanvasRenderingContext2D, projectile: Projectile) => {
    const { x, y } = projectile.position;
    
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Trail effect
    const trailLength = 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - projectile.velocity.x * trailLength, y - projectile.velocity.y * trailLength);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  const drawPowerUp = useCallback((ctx: CanvasRenderingContext2D, powerUp: PowerUp) => {
    const { x, y } = powerUp.position;
    const time = Date.now() * 0.005;
    const bounce = Math.sin(time) * 3;
    
    ctx.save();
    ctx.translate(x, y + bounce);
    ctx.rotate(time * 0.5);
    
    // PowerUp glow
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
    const colors = {
      health: ['#ef4444', 'rgba(239, 68, 68, 0)'],
      ammo: ['#3b82f6', 'rgba(59, 130, 246, 0)'],
      weapon: ['#8b5cf6', 'rgba(139, 92, 246, 0)'],
      shield: ['#06b6d4', 'rgba(6, 182, 212, 0)'],
      damage: ['#f59e0b', 'rgba(245, 158, 11, 0)'],
      speed: ['#10b981', 'rgba(16, 185, 129, 0)']
    };
    
    gradient.addColorStop(0, colors[powerUp.type][0]);
    gradient.addColorStop(1, colors[powerUp.type][1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(-25, -25, 50, 50);
    
    // PowerUp icon
    ctx.beginPath();
    ctx.roundRect(-8, -8, 16, 16, 3);
    ctx.fillStyle = colors[powerUp.type][0];
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }, []);

  const drawObstacle = useCallback((ctx: CanvasRenderingContext2D, obstacle: Obstacle) => {
    const { x, y } = obstacle.position;
    
    ctx.fillStyle = obstacle.type === 'wall' ? '#6b7280' : obstacle.type === 'cover' ? '#92400e' : '#dc2626';
    ctx.fillRect(x, y, obstacle.width, obstacle.height);
    
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, obstacle.width, obstacle.height);
    
    // Texture lines
    if (obstacle.type === 'wall') {
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 1;
      for (let i = 0; i < obstacle.width; i += 10) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i, y + obstacle.height);
        ctx.stroke();
      }
    }
  }, []);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Grid pattern
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    
    // Draw obstacles
    obstacles.forEach(obstacle => drawObstacle(ctx, obstacle));
    
    // Draw power-ups
    powerUps.forEach(powerUp => {
      if (powerUp.isActive) drawPowerUp(ctx, powerUp);
    });
    
    // Draw projectiles
    projectiles.forEach(projectile => {
      if (projectile.isActive) drawProjectile(ctx, projectile);
    });
    
    // Draw players
    players.forEach(player => {
      if (player.isAlive) drawPlayer(ctx, player);
    });
    
    // Crosshair
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 10, centerY);
    ctx.lineTo(centerX + 10, centerY);
    ctx.moveTo(centerX, centerY - 10);
    ctx.lineTo(centerX, centerY + 10);
    ctx.stroke();
  }, [players, projectiles, powerUps, obstacles, drawPlayer, drawProjectile, drawPowerUp, drawObstacle]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keysPressed.current.add(e.key.toLowerCase());
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysPressed.current.delete(e.key.toLowerCase());
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    mousePosition.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }, []);

  const handleMouseClick = useCallback((e: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - canvas.width / 2;
    const mouseY = e.clientY - rect.top - canvas.height / 2;
    const direction = Math.atan2(mouseY, mouseX);
    
    onPlayerShoot(direction);
  }, [onPlayerShoot]);

  const updateMovement = useCallback(() => {
    const now = Date.now();
    if (now - lastMoveTime.current < 16) return; // Limit to ~60 FPS
    
    let dx = 0;
    let dy = 0;
    const speed = 3;
    
    if (keysPressed.current.has('w') || keysPressed.current.has('arrowup')) dy -= speed;
    if (keysPressed.current.has('s') || keysPressed.current.has('arrowdown')) dy += speed;
    if (keysPressed.current.has('a') || keysPressed.current.has('arrowleft')) dx -= speed;
    if (keysPressed.current.has('d') || keysPressed.current.has('arrowright')) dx += speed;
    
    if (dx !== 0 || dy !== 0) {
      const newPosition = {
        x: Math.max(20, Math.min(mapWidth - 20, currentPlayer.position.x + dx)),
        y: Math.max(20, Math.min(mapHeight - 20, currentPlayer.position.y + dy))
      };
      
      const direction = Math.atan2(dy, dx);
      onPlayerMove(newPosition, direction);
      lastMoveTime.current = now;
    }
  }, [currentPlayer.position, mapWidth, mapHeight, onPlayerMove]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.width = mapWidth;
    canvas.height = mapHeight;
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleMouseClick);
    
    const gameLoop = setInterval(() => {
      updateMovement();
      render();
    }, 16);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleMouseClick);
      clearInterval(gameLoop);
    };
  }, [handleKeyDown, handleKeyUp, handleMouseMove, handleMouseClick, updateMovement, render, mapWidth, mapHeight]);

  return (
    <div className="relative bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
      <canvas
        ref={canvasRef}
        className="block cursor-crosshair"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
      
      {/* Game controls overlay */}
      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg p-3 text-white text-sm">
        <div className="font-semibold mb-1">Controls:</div>
        <div>WASD - Move</div>
        <div>Mouse - Aim & Shoot</div>
      </div>
    </div>
  );
};

export default GameCanvas;