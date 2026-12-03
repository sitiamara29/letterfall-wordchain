import { CONFIG } from './config.js';
import { createGameState, WorldManager } from './world.js';
import { renderGameScene } from './render.js';
import { renderHUD, renderChainPanel } from './hud.js';
import { ParticleManager } from './particles.js';
import { trySubmitWord } from './words.js';
import { setupInput } from './input.js';
import { setupScreenshotMode } from './shots.js';
import { sfx } from './sfx.js';

// --- GAME STATE ---
const gameState = createGameState();
const worldManager = new WorldManager();
const particleManager = new ParticleManager();

let canvas, ctx;
let cleanupInput = null;

// --- INITIALIZE GAME ---
window.addEventListener('DOMContentLoaded', () => {
  canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');

  const urlParams = new URLSearchParams(window.location.search);
  const staged = setupScreenshotMode(urlParams, gameState, worldManager.rafts);

  if (!staged) {
    gameState.state = 'title';
  }

  // Setup keyboard input with cleanup
  if (cleanupInput) cleanupInput();
  cleanupInput = setupInput({
    onKeyDown: (e) => handleKeyDown(e)
  });

  requestAnimationFrame(gameLoop);
});

// --- INPUT HANDLING ---
function handleKeyDown(e) {
  if (gameState.state === 'title') {
    if (e.code === 'Enter' || e.code === 'Space') {
      startNewGame();
    }
    return;
  }

  if (gameState.state === 'over') {
    if (e.code === 'Enter' || e.code === 'Space') {
      startNewGame();
    }
    return;
  }

  if (gameState.state === 'playing') {
    if (e.code === 'Enter') {
      // Submit word
      const result = trySubmitWord(
        gameState.currentTypedBuffer, 
        worldManager.rafts, 
        gameState, 
        particleManager, 
        sfx
      );
      
      if (result.success) {
        sfx.playSubmit();
        gameState.currentTypedBuffer = '';
      } else {
        sfx.playError();
        particleManager.spawnScorePopup(CONFIG.RIVER_X + CONFIG.RIVER_WIDTH / 2, 300, result.reason);
      }
      return;
    }

    if (e.code === 'Backspace') {
      sfx.playKeypress();
      gameState.currentTypedBuffer = gameState.currentTypedBuffer.slice(0, -1);
      return;
    }

    if (e.code === 'Escape') {
      gameState.currentTypedBuffer = '';
      return;
    }

    // Type letter (A-Z)
    if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
      if (gameState.currentTypedBuffer.length < 12) {
        sfx.playKeypress();
        gameState.currentTypedBuffer += e.key.toUpperCase();
      }
    }
  }
}

function startNewGame() {
  gameState.state = 'playing';
  gameState.score = 0;
  gameState.lives = CONFIG.INITIAL_LIVES;
  gameState.timeRemaining = CONFIG.ROUND_DURATION;
  gameState.multiplier = 1;
  gameState.wordsFormedCount = 0;
  gameState.bestWord = '';
  gameState.bestWordLength = 0;
  gameState.lastWord = '';
  gameState.lastWordRafts = [];
  gameState.currentTypedBuffer = '';
  worldManager.reset();
}

function onLifeLost(raft) {
  gameState.lives--;
  sfx.playLifeLost();
  
  // Reset chain multiplier on life lost
  gameState.multiplier = 1;
  gameState.lastWord = '';
  gameState.lastWordRafts = [];

  particleManager.spawnScorePopup(raft.x + raft.width / 2, CONFIG.WATERFALL_Y - 10, '-1 LIFE');

  if (gameState.lives <= 0) {
    gameState.lives = 0;
    gameState.state = 'over';
  }
}

// --- MAIN GAME LOOP ---
let lastTime = performance.now();

function gameLoop(timestamp) {
  const dt = Math.min(0.1, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  // Update
  if (gameState.state === 'playing') {
    worldManager.update(dt, gameState, particleManager, onLifeLost);
  }
  particleManager.update(dt);

  // Render Scene
  renderGameScene(ctx, gameState, worldManager.rafts, particleManager);
  particleManager.render(ctx);

  if (gameState.state === 'playing' || gameState.state === 'over') {
    renderHUD(ctx, gameState, gameState.currentTypedBuffer);
    renderChainPanel(ctx, gameState, worldManager.rafts);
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
  ctx.fillStyle = 'rgba(11, 19, 41, 0.90)';
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Title Box
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(160, 45, 640, 455, 16);
  ctx.fill();
  ctx.stroke();

  // Game Title
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LETTERFALL', CONFIG.CANVAS_WIDTH / 2, 110);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('THE TYPING WORD GAME WITH A CHAIN TWIST', CONFIG.CANVAS_WIDTH / 2, 140);

  // How-to-Play Instructions
  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.font = '14px system-ui, sans-serif';
  
  const instructions = [
    '1. Wooden rafts carry parchment letter tiles down the winding river.',
    '2. Type valid words from visible letters on screen and press ENTER to sink them.',
    '3. CHAIN RULE: Every word after the first must share at least 1 letter with your last word!',
    '   • Chaining words doubles your multiplier (x1, x2, x4, x8...). Breaking resets to x1.',
    '4. 3 Paper Lanterns (Lives): Tiles reaching the waterfall cost a life.',
    '5. 90 seconds on the clock. 6+ letter words trigger an Inkwell Bonus clearance (+500pts)!',
  ];

  let startY = 185;
  for (const line of instructions) {
    ctx.textAlign = 'left';
    ctx.fillText(line, 200, startY);
    startY += 32;
  }

  // Prompt to Start
  ctx.textAlign = 'center';
  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR SPACE TO START', CONFIG.CANVAS_WIDTH / 2, 455);
  ctx.textAlign = 'left';
}

// --- GAME OVER / END SCREEN ---
function renderGameOverScreen(ctx, gameState) {
  ctx.fillStyle = 'rgba(11, 19, 41, 0.90)';
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(230, 80, 500, 380, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROUND OVER', CONFIG.CANVAS_WIDTH / 2, 140);

  // Final Stats
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '13px system-ui, sans-serif';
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
