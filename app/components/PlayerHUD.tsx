"use client";

import React from 'react';
import { Player, Weapon } from '../types';

interface PlayerHUDProps {
  player: Player;
  availableWeapons: Weapon[];
  onWeaponSwitch: (weaponId: string) => void;
  gameStats: {
    kills: number;
    deaths: number;
    accuracy: number;
    shotsFired: number;
  };
}

const PlayerHUD: React.FC<PlayerHUDProps> = ({
  player,
  availableWeapons,
  onWeaponSwitch,
  gameStats
}) => {
  const healthPercentage = (player.health / player.maxHealth) * 100;
  const ammoPercentage = (player.weapon.ammo / player.weapon.maxAmmo) * 100;

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
        {/* Player Info */}
        <div className="bg-black/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <div className="flex items-center space-x-3 mb-3">
            <img
              src={player.profileImage || '/placeholder.svg?height=40&width=40'}
              alt={player.name}
              className="w-10 h-10 rounded-full border-2 border-blue-400"
            />
            <div>
              <h3 className="text-white font-bold text-lg">{player.name}</h3>
              <div className="text-blue-300 text-sm">Score: {player.score}</div>
            </div>
          </div>
          
          {/* Health Bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs text-white mb-1">
              <span>Health</span>
              <span>{player.health}/{player.maxHealth}</span>
            </div>
            <div className="w-32 h-3 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  healthPercentage > 60 ? 'bg-green-500' :
                  healthPercentage > 30 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${healthPercentage}%` }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
            <div>Kills: <span className="text-green-400">{gameStats.kills}</span></div>
            <div>Deaths: <span className="text-red-400">{gameStats.deaths}</span></div>
            <div>Accuracy: <span className="text-blue-400">{gameStats.accuracy}%</span></div>
            <div>Shots: <span className="text-yellow-400">{gameStats.shotsFired}</span></div>
          </div>
        </div>

        {/* Mini Map Placeholder */}
        <div className="bg-black/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <div className="w-32 h-24 bg-gray-800 rounded-lg flex items-center justify-center">
            <span className="text-gray-400 text-xs">Mini Map</span>
          </div>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-auto">
        {/* Weapon Info */}
        <div className="bg-black/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <div className="flex items-center space-x-3 mb-3">
            <div className="text-3xl">{player.weapon.icon}</div>
            <div>
              <h4 className="text-white font-bold">{player.weapon.name}</h4>
              <div className="text-gray-300 text-sm">DMG: {player.weapon.damage}</div>
            </div>
          </div>
          
          {/* Ammo Bar */}
          <div className="mb-3">
            <div className="flex justify-between text-xs text-white mb-1">
              <span>Ammo</span>
              <span>{player.weapon.ammo}/{player.weapon.maxAmmo}</span>
            </div>
            <div className="w-40 h-3 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  ammoPercentage > 50 ? 'bg-blue-500' :
                  ammoPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${ammoPercentage}%` }}
              />
            </div>
          </div>

          {/* Weapon Stats */}
          <div className="grid grid-cols-3 gap-2 text-xs text-gray-300">
            <div>Range: {player.weapon.range}</div>
            <div>Rate: {player.weapon.fireRate}</div>
            <div>Speed: {player.weapon.projectileSpeed}</div>
          </div>
        </div>

        {/* Weapon Selection */}
        <div className="bg-black/70 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <div className="text-white text-sm mb-2 font-semibold">Weapons</div>
          <div className="flex space-x-2">
            {availableWeapons.map((weapon, index) => (
              <button
                key={weapon.id}
                onClick={() => onWeaponSwitch(weapon.id)}
                className={`w-12 h-12 rounded-lg border-2 transition-all duration-200 flex items-center justify-center ${
                  player.weapon.id === weapon.id
                    ? 'border-blue-400 bg-blue-500/30'
                    : 'border-gray-600 bg-gray-800/50 hover:border-gray-400'
                }`}
                title={weapon.name}
              >
                <span className="text-xl">{weapon.icon}</span>
                <span className="absolute -top-1 -left-1 text-xs bg-gray-700 text-white rounded px-1">
                  {index + 1}
                </span>
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-2">Press 1-{availableWeapons.length} to switch</div>
        </div>
      </div>

      {/* Center Notifications */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {player.health <= 0 && (
          <div className="bg-red-600/90 backdrop-blur-sm rounded-xl p-6 border border-red-400 text-center">
            <div className="text-white text-2xl font-bold mb-2">💀 ELIMINATED</div>
            <div className="text-red-200">Respawning soon...</div>
          </div>
        )}
      </div>

      {/* Controls Help */}
      <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-3 text-xs text-gray-300 pointer-events-auto">
        <div className="font-semibold text-white mb-2">Controls</div>
        <div>WASD - Move</div>
        <div>Mouse - Aim & Shoot</div>
        <div>1-{availableWeapons.length} - Switch Weapons</div>
        <div>R - Reload</div>
      </div>
    </div>
  );
};

export default PlayerHUD;