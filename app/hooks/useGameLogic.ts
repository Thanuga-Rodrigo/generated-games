"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { Player, Projectile, PowerUp, AIPlayer, GameStats, Weapon, GameEvent } from '../types';

const WEAPONS: Weapon[] = [
  {
    id: 'assault-rifle',
    name: 'Assault Rifle',
    damage: 25,
    fireRate: 150,
    range: 400,
    ammo: 30,
    maxAmmo: 30,
    reloadTime: 2000,
    projectileSpeed: 800,
    icon: '🔫'
  },
  {
    id: 'shotgun',
    name: 'Shotgun',
    damage: 60,
    fireRate: 800,
    range: 200,
    ammo: 8,
    maxAmmo: 8,
    reloadTime: 3000,
    projectileSpeed: 600,
    icon: '💥'
  },
  {
    id: 'sniper',
    name: 'Sniper Rifle',
    damage: 100,
    fireRate: 1500,
    range: 800,
    ammo: 5,
    maxAmmo: 5,
    reloadTime: 4000,
    projectileSpeed: 1200,
    icon: '🎯'
  }
];

interface UseGameLogicProps {
  mapBounds: { width: number; height: number };
  gameMode: 'multiplayer' | 'ai';
  onGameEvent?: (event: GameEvent) => void;
}

export const useGameLogic = ({ mapBounds, gameMode, onGameEvent }: UseGameLogicProps) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [gameStats, setGameStats] = useState<GameStats>({
    totalKills: 0,
    totalDeaths: 0,
    accuracy: 0,
    shotsFired: 0,
    shotsHit: 0,
    damageDealt: 0,
    survivalTime: 0
  });

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  const initializePowerUps = useCallback(() => {
    const newPowerUps: PowerUp[] = [];
    for (let i = 0; i < 5; i++) {
      newPowerUps.push({
        id: `powerup-${i}`,
        type: ['health', 'ammo', 'weapon'][Math.floor(Math.random() * 3)] as 'health' | 'ammo' | 'weapon',
        position: {
          x: Math.random() * (mapBounds.width - 100) + 50,
          y: Math.random() * (mapBounds.height - 100) + 50
        },
        value: 50,
        respawnTime: 30000
      });
    }
    setPowerUps(newPowerUps);
  }, [mapBounds]);

  const startGameLoop = useCallback(() => {
    gameLoopRef.current = setInterval(() => {
      const now = Date.now();
      const deltaTime = now - lastUpdateRef.current;
      lastUpdateRef.current = now;

      updateProjectiles(deltaTime);
      updateAI(deltaTime);
      checkCollisions();
    }, 16); // 60 FPS
  }, []);

  // Initialize game
  useEffect(() => {
    initializePowerUps();
    startGameLoop();

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [initializePowerUps, startGameLoop]);

  const updateProjectiles = (deltaTime: number) => {
    setProjectiles(prev => {
      return prev.map(projectile => {
        const newX = projectile.position.x + projectile.velocity.x * (deltaTime / 1000);
        const newY = projectile.position.y + projectile.velocity.y * (deltaTime / 1000);
        const distance = Math.sqrt(
          Math.pow(projectile.velocity.x * (deltaTime / 1000), 2) +
          Math.pow(projectile.velocity.y * (deltaTime / 1000), 2)
        );

        return {
          ...projectile,
          position: { x: newX, y: newY },
          distanceTraveled: projectile.distanceTraveled + distance
        };
      }).filter(projectile => {
        // Remove projectiles that are out of bounds or exceeded range
        return projectile.position.x >= 0 &&
               projectile.position.x <= mapBounds.width &&
               projectile.position.y >= 0 &&
               projectile.position.y <= mapBounds.height &&
               projectile.distanceTraveled < projectile.range;
      });
    });
  };

  const updateAI = (deltaTime: number) => {
    if (gameMode !== 'ai') return;

    setPlayers(prev => {
      return prev.map(player => {
        if ('difficulty' in player) {
          const aiPlayer = player as AIPlayer;
          const now = Date.now();
          
          // AI decision making every 500ms
          if (now - aiPlayer.lastDecision > 500) {
            const humanPlayer = prev.find(p => !('difficulty' in p));
            if (humanPlayer && humanPlayer.isAlive) {
              const distance = Math.sqrt(
                Math.pow(humanPlayer.position.x - aiPlayer.position.x, 2) +
                Math.pow(humanPlayer.position.y - aiPlayer.position.y, 2)
              );

              // AI behavior based on distance and health
              if (distance < 150 && aiPlayer.health > 30) {
                aiPlayer.behaviorState = 'attack';
              } else if (distance < 300 && aiPlayer.health > 50) {
                aiPlayer.behaviorState = 'chase';
              } else if (aiPlayer.health < 30) {
                aiPlayer.behaviorState = 'retreat';
              } else {
                aiPlayer.behaviorState = 'patrol';
              }

              // Execute AI behavior
              executeAIBehavior(aiPlayer, humanPlayer, deltaTime);
              aiPlayer.lastDecision = now;
            }
          }
        }
        return player;
      });
    });
  };

  const executeAIBehavior = (aiPlayer: AIPlayer, target: Player, deltaTime: number) => {
    const dx = target.position.x - aiPlayer.position.x;
    const dy = target.position.y - aiPlayer.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    switch (aiPlayer.behaviorState) {
      case 'chase':
      case 'attack':
        // Move towards target
        if (distance > 100) {
          const moveSpeed = 100; // pixels per second
          const normalizedDx = dx / distance;
          const normalizedDy = dy / distance;
          
          aiPlayer.position.x += normalizedDx * moveSpeed * (deltaTime / 1000);
          aiPlayer.position.y += normalizedDy * moveSpeed * (deltaTime / 1000);
        }
        
        // Shoot if in range and has ammo
        if (distance < aiPlayer.weapon.range && aiPlayer.weapon.ammo > 0) {
          const now = Date.now();
          if (now - aiPlayer.lastShot > aiPlayer.weapon.fireRate) {
            shootProjectile(aiPlayer.uuid, target.position.x, target.position.y);
            aiPlayer.lastShot = now;
          }
        }
        break;
        
      case 'retreat':
        // Move away from target
        const retreatSpeed = 120;
        const normalizedDx = -dx / distance;
        const normalizedDy = -dy / distance;
        
        aiPlayer.position.x += normalizedDx * retreatSpeed * (deltaTime / 1000);
        aiPlayer.position.y += normalizedDy * retreatSpeed * (deltaTime / 1000);
        break;
        
      case 'patrol':
        // Random movement
        const patrolSpeed = 50;
        const randomAngle = Math.random() * Math.PI * 2;
        aiPlayer.position.x += Math.cos(randomAngle) * patrolSpeed * (deltaTime / 1000);
        aiPlayer.position.y += Math.sin(randomAngle) * patrolSpeed * (deltaTime / 1000);
        break;
    }

    // Keep AI within bounds
    aiPlayer.position.x = Math.max(25, Math.min(mapBounds.width - 25, aiPlayer.position.x));
    aiPlayer.position.y = Math.max(25, Math.min(mapBounds.height - 25, aiPlayer.position.y));
  };

  const checkCollisions = () => {
    setProjectiles(prev => {
      const remainingProjectiles: Projectile[] = [];
      
      prev.forEach(projectile => {
        let hit = false;
        
        setPlayers(prevPlayers => {
          return prevPlayers.map(player => {
            if (player.uuid !== projectile.playerId && player.isAlive) {
              const distance = Math.sqrt(
                Math.pow(player.position.x - projectile.position.x, 2) +
                Math.pow(player.position.y - projectile.position.y, 2)
              );
              
              if (distance < 25) { // Hit radius
                hit = true;
                const newHealth = Math.max(0, player.health - projectile.damage);
                
                if (newHealth <= 0) {
                  // Player killed
                  onGameEvent?.({
                    type: 'player-killed',
                    playerId: projectile.playerId,
                    targetId: player.uuid,
                    data: { damage: projectile.damage },
                    timestamp: Date.now()
                  });
                  
                  return {
                    ...player,
                    health: 0,
                    isAlive: false,
                    deaths: player.deaths + 1
                  };
                } else {
                  // Player hit
                  onGameEvent?.({
                    type: 'player-hit',
                    playerId: projectile.playerId,
                    targetId: player.uuid,
                    data: { damage: projectile.damage },
                    timestamp: Date.now()
                  });
                  
                  return {
                    ...player,
                    health: newHealth
                  };
                }
              }
            }
            return player;
          });
        });
        
        if (!hit) {
          remainingProjectiles.push(projectile);
        }
      });
      
      return remainingProjectiles;
    });
  };

  const movePlayer = useCallback((playerId: string, direction: string) => {
    setPlayers(prev => {
      return prev.map(player => {
        if (player.uuid === playerId && player.isAlive) {
          const moveSpeed = 150;
          let newX = player.position.x;
          let newY = player.position.y;
          
          switch (direction) {
            case 'up':
              newY = Math.max(25, player.position.y - moveSpeed * 0.016);
              break;
            case 'down':
              newY = Math.min(mapBounds.height - 25, player.position.y + moveSpeed * 0.016);
              break;
            case 'left':
              newX = Math.max(25, player.position.x - moveSpeed * 0.016);
              break;
            case 'right':
              newX = Math.min(mapBounds.width - 25, player.position.x + moveSpeed * 0.016);
              break;
          }
          
          return {
            ...player,
            position: { x: newX, y: newY },
            isMoving: true
          };
        }
        return player;
      });
    });
  }, [mapBounds]);

  const shootProjectile = useCallback((playerId: string, targetX: number, targetY: number) => {
    setPlayers(prev => {
      return prev.map(player => {
        if (player.uuid === playerId && player.isAlive && player.weapon.ammo > 0) {
          const now = Date.now();
          if (now - player.lastShot > player.weapon.fireRate) {
            const dx = targetX - player.position.x;
            const dy = targetY - player.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const normalizedDx = dx / distance;
            const normalizedDy = dy / distance;
            
            const newProjectile: Projectile = {
              id: `projectile-${Date.now()}-${Math.random()}`,
              playerId: player.uuid,
              position: { ...player.position },
              velocity: {
                x: normalizedDx * player.weapon.projectileSpeed,
                y: normalizedDy * player.weapon.projectileSpeed
              },
              damage: player.weapon.damage,
              range: player.weapon.range,
              distanceTraveled: 0,
              createdAt: now
            };
            
            setProjectiles(prevProjectiles => [...prevProjectiles, newProjectile]);
            setGameStats(prevStats => ({
              ...prevStats,
              shotsFired: prevStats.shotsFired + 1
            }));
            
            return {
              ...player,
              weapon: {
                ...player.weapon,
                ammo: player.weapon.ammo - 1
              },
              lastShot: now
            };
          }
        }
        return player;
      });
    });
  }, []);

  const switchWeapon = useCallback((playerId: string, weaponId: string) => {
    const weapon = WEAPONS.find(w => w.id === weaponId);
    if (!weapon) return;
    
    setPlayers(prev => {
      return prev.map(player => {
        if (player.uuid === playerId) {
          return {
            ...player,
            weapon: { ...weapon }
          };
        }
        return player;
      });
    });
  }, []);

  const addPlayer = useCallback((player: Player) => {
    setPlayers(prev => [...prev, player]);
  }, []);

  const removePlayer = useCallback((playerId: string) => {
    setPlayers(prev => prev.filter(p => p.uuid !== playerId));
  }, []);

  return {
    players,
    projectiles,
    powerUps,
    gameStats,
    availableWeapons: WEAPONS,
    movePlayer,
    shootProjectile,
    switchWeapon,
    addPlayer,
    removePlayer,
    setPlayers
  };
};