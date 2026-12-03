import { CONFIG } from './config.js';
import { createRaft, updateRafts } from './tiles.js';

export function createGameState() {
  return {
    state: 'title', // 'title', 'playing', 'over'
    score: 0,
    lives: CONFIG.INITIAL_LIVES,
    timeRemaining: CONFIG.ROUND_DURATION,
    multiplier: 1,
    wordsFormedCount: 0,
    bestWord: '',
    bestWordLength: 0,
    lastWord: '',
    lastWordRafts: [],
    currentTypedBuffer: ''
  };
}

export class WorldManager {
  constructor() {
    this.rafts = [];
    this.nextRaftId = 1;
    this.spawnTimer = 0;
    this.nextSpawnInterval = 2.0;
  }

  reset() {
    this.rafts.length = 0;
    this.nextRaftId = 1;
    this.spawnTimer = 0;
    this.nextSpawnInterval = 1.8;
  }

  update(dt, gameState, particleManager, onLifeLost) {
    if (gameState.state !== 'playing') return;

    // Update timer
    gameState.timeRemaining -= dt;
    if (gameState.timeRemaining <= 0) {
      gameState.timeRemaining = 0;
      gameState.state = 'over';
      return;
    }

    // Spawn rafts
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.nextSpawnInterval && this.rafts.length < CONFIG.MAX_ACTIVE_RAFTS) {
      this.spawnTimer = 0;
      this.nextSpawnInterval = CONFIG.SPAWN_INTERVAL_MIN + Math.random() * (CONFIG.SPAWN_INTERVAL_MAX - CONFIG.SPAWN_INTERVAL_MIN);
      
      // Random X position within river width
      const margin = 30;
      const x = CONFIG.RIVER_X + margin + Math.random() * (CONFIG.RIVER_WIDTH - margin * 2 - 56);
      const y = -50;
      const speed = CONFIG.RAFT_SPEED_MIN + Math.random() * CONFIG.RAFT_SPEED_PTS;
      
      this.rafts.push(createRaft(this.nextRaftId++, x, y, null, speed));
    }

    // Update rafts
    updateRafts(this.rafts, dt, onLifeLost, particleManager);
  }
}
