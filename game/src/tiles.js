import { CONFIG } from './config.js';

// Frequency of letters based on English word frequency for engaging play
const LETTER_POOL = 'AAAAAABBCCCDDEEEEEEEFGHIIIIJKLMNNNNOOOOPQRRRSSSTTTUUUVVWY';

export function getRandomLetter() {
  const idx = Math.floor(Math.random() * LETTER_POOL.length);
  return LETTER_POOL[idx];
}

export function createRaft(id, x, y, letter = null, speed = 40) {
  const w = 56;
  const h = 42;
  return {
    id,
    x,
    y,
    width: w,
    height: h,
    letter: letter || getRandomLetter(),
    speed: speed + (Math.random() * 15 - 7.5),
    tilt: (Math.random() - 0.5) * 0.12,
    tiltSpeed: (Math.random() - 0.5) * 0.02,
    sinking: false,
    sinkProgress: 0,
    matchedInWord: false
  };
}

export function updateRafts(rafts, dt, onLifeLost, particleManager) {
  for (let i = rafts.length - 1; i >= 0; i--) {
    const r = rafts[i];
    
    if (r.sinking) {
      r.sinkProgress += dt * 2.5;
      if (r.sinkProgress >= 1) {
        rafts.splice(i, 1);
      }
      continue;
    }

    // Move raft down river
    r.y += r.speed * dt;
    r.tilt += r.tiltSpeed * dt;
    if (Math.abs(r.tilt) > 0.08) r.tiltSpeed *= -1;

    // Check if raft reached waterfall
    if (r.y >= CONFIG.WATERFALL_Y - 15) {
      r.sinking = true;
      r.sinkProgress = 0;
      onLifeLost(r);
      
      // Spawn splash particles at waterfall
      if (particleManager) {
        particleManager.spawnSplash(r.x + r.width / 2, CONFIG.WATERFALL_Y);
      }
    }
  }
}
