import { CONFIG } from './config.js';
import { spawnRaft, updateRafts } from './tiles.js';
import { processSubmittedWord } from './words.js';
import { createParticleManager } from './particles.js';
import { renderGameScene } from './render.js';
import { renderHUD } from './hud.js';
import { renderChainPanel } from './chainpanel.js';
import { playSound } from './sfx.js';
import { setupScreenshotMode } from './shots.js';

// --- GAME STATE ---
const gameState = {
  state: 'title', // 'title', 'playing', 'over'
  score: 0,
  lives: CONFIG.INITIAL_LIVES,
  timeRemaining: CONFIG.ROUND_DURATION,
  multiplier: 1,
  lastWord: null,
  lastWordRafts: [],
  bestWord: null,
  bestWordLength: 0,
  wordsFormedCount: 0
};

let rafts = [];
let nextRaftId = 1;
let spawnTimer = 0;
let currentTypedBuffer = '';
const particles = createParticleManager();

// Canvas & Context Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Initialize game
function initGame() {
  gameState.score = 0;
  gameState.lives = CONFIG.INITIAL_LIVES;
  gameState.timeRemaining = CONFIG.ROUND_DURATION;
  gameState.multiplier = 1;
  gameState.lastWord = null;
  gameState.lastWordRafts = [];
  gameState.bestWord = null;
  gameState.bestWordLength = 0;
  gameState.wordsFormedCount = 0;
  rafts = [];
  nextRaftId = 1;
  spawnTimer = 0;
  currentTypedBuffer = '';
  
  // Spawn initial 4 rafts
  for (let i = 0; i < 4; i++) {
    nextRaftId = spawnRaft(rafts, nextRaftId);
    if (rafts[i]) {
      rafts[i].y = 80 + i * 100;
    }
  }
}

// --- INPUT HANDLING ---
window.addEventListener('keydown', (e) => {
  if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) return; // Allow dev tools
  
  if (gameState.state === 'title') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      initGame();
      gameState.state = 'playing';
      playSound('chime');
    }
    return;
  }
  
  if (gameState.state === 'over') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      initGame();
      gameState.state = 'playing';
      playSound('chime');
    }
    return;
  }
  
  if (gameState.state === 'playing') {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentTypedBuffer.length > 0) {
        const result = processSubmittedWord(
          currentTypedBuffer,
          rafts,
          gameState,
          particles.add,
          playSound
        );
        currentTypedBuffer = '';
      }
      return;
    }
    
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (currentTypedBuffer.length > 0) {
        currentTypedBuffer = currentTypedBuffer.slice(0, -1);
      }
      return;
    }
    
    // Alphanumeric typing
    if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      if (currentTypedBuffer.length < 16) {
        currentTypedBuffer += e.key.toLowerCase();
      }
    }
  }
});

// --- MAIN GAME LOOP ---
let lastTime = performance.now();

function gameLoop(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  // Update
  if (gameState.state === 'playing') {
    gameState.timeRemaining -= dt;
    if (gameState.timeRemaining <= 0) {
      gameState.timeRemaining = 0;
      gameState.state = 'over';
      playSound('typo');
    }

    // Spawn rafts timer
    spawnTimer += dt;
    const interval = CONFIG.SPAWN_INTERVAL_MIN + Math.random() * (CONFIG.SPAWN_INTERVAL_MAX - CONFIG.SPAWN_INTERVAL_MIN);
    if (spawnTimer >= interval) {
      spawnTimer = 0;
      nextRaftId = spawnRaft(rafts, nextRaftId);
    }

    // Update rafts & check waterfall loss
    updateRafts(rafts, dt, (lostRaft) => {
      gameState.lives--;
      particles.triggerShake(8, 0.4);
      playSound('typo');
      particles.add('splash', lostRaft.x + lostRaft.width/2, CONFIG.WATERFALL_Y, 'LOST');
      
      if (gameState.lives <= 0) {
        gameState.lives = 0;
        gameState.state = 'over';
      }
    });
  }

  particles.update(dt);

  // Render
  renderGameScene(ctx, gameState, rafts, particles);
  particles.render(ctx);

  if (gameState.state === 'playing' || gameState.state === 'over') {
    renderHUD(ctx, gameState, currentTypedBuffer);
    renderChainPanel(ctx, gameState, rafts);
  }

  // --- OVERLAY SCREENS ---
  if (gameState.state === 'title') {
    renderTitleScreen(ctx);
  } else if (gameState.state === 'over') {
    renderGameOverScreen(ctx, gameState);
  }

  requestAnimationFrame(gameLoop);
}

// --- TITLE SCREEN & HOW-TO-PLAY ---
function renderTitleScreen(ctx) {
  ctx.fillStyle = 'rgba(11, 19, 41, 0.88)';
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Title Box
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(180, 50, 600, 440, 16);
  ctx.fill();
  ctx.stroke();

  // Game Title
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LETTERFALL', CONFIG.CANVAS_WIDTH / 2, 115);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('THE TYPING WORD GAME WITH A CHAIN TWIST', CONFIG.CANVAS_WIDTH / 2, 145);

  // How-to-Play Instructions
  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.font = '15px system-ui, sans-serif';
  
  const instructions = [
    '1. Wooden rafts carry letters down the river toward the waterfall.',
    '2. Type a valid word using visible letters on screen, press ENTER to sink them.',
    '3. CHAIN RULE: Every word after the first must share at least 1 letter with your last word!',
    '   • Chaining words doubles your multiplier (x1, x2, x3...). Breaking resets to x1.',
    '4. 3 Paper Lanterns (Lives): Tiles reaching the waterfall cost a life.',
    '5. 90 seconds on the clock. 6+ letter words trigger an Inkwell Bonus clearance!',
  ];

  let startY = 190;
  for (const line of instructions) {
    ctx.textAlign = 'left';
    ctx.fillText(line, 220, startY);
    startY += 30;
  }

  // Prompt to Start
  ctx.textAlign = 'center';
  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR SPACE TO START', CONFIG.CANVAS_WIDTH / 2, 445);
  ctx.textAlign = 'left';
}

// --- GAME OVER / END SCREEN ---
function renderGameOverScreen(ctx, gameState) {
  ctx.fillStyle = 'rgba(11, 19, 41, 0.88)';
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(230, 80, 500, 380, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROUND OVER', CONFIG.CANVAS_WIDTH / 2, 140);

  // Final Stats
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', CONFIG.CANVAS_WIDTH / 2, 185);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText(gameState.score.toLocaleString(), CONFIG.CANVAS_WIDTH / 2, 225);

  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Best Word: ${gameState.bestWord ? gameState.bestWord.toUpperCase() + ` (${gameState.bestWordLength} letters)` : 'NONE'}`, CONFIG.CANVAS_WIDTH / 2, 280);
  ctx.fillText(`Total Words Formed: ${gameState.wordsFormedCount}`, CONFIG.CANVAS_WIDTH / 2, 315);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY AGAIN', CONFIG.CANVAS_WIDTH / 2, 395);
  ctx.textAlign = 'left';
}

// --- INITIALIZE & START ---
window.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const staged = setupScreenshotMode(urlParams, gameState, rafts);
  
  if (!staged) {
    gameState.state = 'title';
  }
  
  requestAnimationFrame(gameLoop);
});
