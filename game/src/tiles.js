import { CONFIG } from './config.js';

const LETTER_POOL = [
  'E','E','E','E','E','E','E','E','E','E','E','E',
  'A','A','A','A','A','A','A','A','A',
  'I','I','I','I','I','I','I','I','I',
  'O','O','O','O','O','O','O','O',
  'N','N','N','N','N','N',
  'R','R','R','R','R','R',
  'T','T','T','T','T','T',
  'L','L','L','L',
  'S','S','S','S',
  'U','U','U','U',
  'D','D','D','D',
  'G','G','G',
  'B','B','C','C','M','M','P','P','F','F','H','H','V','V','W','W','Y','Y',
  'K','J','X','Q','Z'
];

export function createRaft(id, x, y, letter, speed) {
  return {
    id: id,
    x: x,
    y: y,
    width: 52,
    height: 44,
    letter: letter,
    speed: speed || (CONFIG.RAFT_SPEED_MIN + Math.random() * CONFIG.RAFT_SPEED_PTS),
    bobOffset: Math.random() * Math.PI * 2,
    bobSpeed: 3 + Math.random() * 2,
    tilt: (Math.random() - 0.5) * 0.1,
    sinking: false,
    sinkProgress: 0,
    selected: false,
    spawnTime: performance.now()
  };
}

export function spawnRaft(rafts, nextId) {
  if (rafts.length >= CONFIG.MAX_ACTIVE_RAFTS) return nextId;
  
  const minX = CONFIG.RIVER_X + 20;
  const maxX = CONFIG.RIVER_X + CONFIG.RIVER_WIDTH - 70;
  let x = minX + Math.random() * (maxX - minX);
  
  let attempts = 0;
  while (attempts < 5) {
    let overlap = false;
    for (const r of rafts) {
      if (r.y < 150 && Math.abs(r.x - x) < 60) {
        overlap = true;
        break;
      }
    }
    if (!overlap) break;
    x = minX + Math.random() * (maxX - minX);
    attempts++;
  }
  
  const letter = LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)];
  const y = -50;
  const raft = createRaft(nextId++, x, y, letter);
  rafts.push(raft);
  return nextId;
}

export function updateRafts(rafts, dt, onWaterfallLoss) {
  for (let i = rafts.length - 1; i >= 0; i--) {
    const r = rafts[i];
    
    if (r.sinking) {
      r.sinkProgress += dt * 3.5;
      r.y += dt * 20;
      if (r.sinkProgress >= 1) {
        rafts.splice(i, 1);
      }
      continue;
    }
    
    r.y += r.speed * dt;
    r.bobOffset += dt * r.bobSpeed;
    r.tilt = Math.sin(r.bobOffset * 0.7) * 0.08;
    
    if (r.y >= CONFIG.WATERFALL_Y - 15) {
      rafts.splice(i, 1);
      if (onWaterfallLoss) {
        onWaterfallLoss(r);
      }
    }
  }
}
