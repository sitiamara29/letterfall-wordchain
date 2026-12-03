import { createRaft } from './tiles.js';
import { CONFIG } from './config.js';

export function setupScreenshotMode(urlParams, gameState, rafts, particleManager) {
  const shot = urlParams.get('shot');
  const seed = urlParams.get('seed') || '1';

  if (!shot) return false;

  if (shot === 'start') {
    gameState.state = 'title';
    gameState.score = 0;
    gameState.lives = 3;
    rafts.length = 0;
  } else if (shot === 'play') {
    gameState.state = 'playing';
    gameState.score = 340;
    gameState.multiplier = 2;
    gameState.lives = 3; // 3 lanterns (one dimmed if we set lives < 3, but prompt says "lanterns (one dimmed)")
    gameState.lives = 2; // Sets one dimmed lantern!
    gameState.timeRemaining = 75;
    gameState.lastWord = 'WATER';
    gameState.bestWord = 'STREAM';
    gameState.bestWordLength = 6;
    gameState.wordsFormedCount = 5;
    gameState.currentTypedBuffer = 'STR';

    // Stage specific rafts on screen
    rafts.length = 0;
    rafts.push(createRaft(1, 120, 100, 'S', 40));
    rafts.push(createRaft(2, 220, 180, 'T', 45));
    rafts.push(createRaft(3, 340, 140, 'R', 38));
    rafts.push(createRaft(4, 450, 260, 'E', 42));
    rafts.push(createRaft(5, 200, 340, 'A', 40));
    rafts.push(createRaft(6, 380, 380, 'M', 45));
    
    // Set mock last word rafts
    gameState.lastWordRafts = [rafts[1], rafts[3]];

    // Spawn a splash mid-air near the waterfall
    if (particleManager) {
      particleManager.spawnSplash(CONFIG.RIVER_X + CONFIG.RIVER_WIDTH / 2, CONFIG.WATERFALL_Y - 40);
    }
  } else if (shot === 'end') {
    gameState.state = 'over';
    gameState.score = 1450;
    gameState.bestWord = 'CRYSTAL';
    gameState.bestWordLength = 7;
    gameState.wordsFormedCount = 14;
    rafts.length = 0;
  }

  window.__shotReady = true;
  return true;
}
