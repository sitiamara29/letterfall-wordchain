import { CONFIG } from './config.js';
import { getSharedLettersCount } from './words.js';

export function renderHUD(ctx, gameState, currentTypedBuffer) {
  const panelX = CONFIG.RIVER_X + CONFIG.RIVER_WIDTH + 20; // 680
  const panelY = 20;
  const panelW = CONFIG.CANVAS_WIDTH - panelX - 20; // 260
  const panelH = CONFIG.CANVAS_HEIGHT - 40; // 500

  // HUD Background Panel
  ctx.fillStyle = 'rgba(19, 28, 56, 0.95)';
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 12);
  ctx.fill();
  ctx.stroke();

  // --- SCORE ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', panelX + 20, panelY + 35);

  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.font = 'bold 28px system-ui, sans-serif';
  const scoreVal = typeof gameState.score === 'number' && !isNaN(gameState.score) ? gameState.score : 0;
  ctx.fillText(scoreVal.toLocaleString(), panelX + 20, panelY + 68);

  // Multiplier Badge
  const multiplierVal = typeof gameState.multiplier === 'number' && !isNaN(gameState.multiplier) ? gameState.multiplier : 1;
  if (multiplierVal > 1) {
    ctx.fillStyle = CONFIG.COLOR_TEAL;
    ctx.beginPath();
    ctx.roundRect(panelX + 170, panelY + 40, 70, 30, 6);
    ctx.fill();
    ctx.fillStyle = CONFIG.COLOR_NAVY;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${multiplierVal}`, panelX + 205, panelY + 61);
    ctx.textAlign = 'left';
  }

  // --- LIVES (PAPER LANTERNS) ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('PAPER LANTERNS', panelX + 20, panelY + 105);

  const lanternY = panelY + 115;
  const livesVal = typeof gameState.lives === 'number' && !isNaN(gameState.lives) ? gameState.lives : CONFIG.INITIAL_LIVES;
  for (let i = 0; i < CONFIG.INITIAL_LIVES; i++) {
    const lx = panelX + 20 + i * 45;
    const lit = i < livesVal;
    
    // Lantern hanger line
    ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + 15, lanternY);
    ctx.lineTo(lx + 15, lanternY + 10);
    ctx.stroke();

    // Lantern body
    ctx.fillStyle = lit ? CONFIG.COLOR_LANTERN_LIT : CONFIG.COLOR_LANTERN_OFF;
    ctx.strokeStyle = lit ? CONFIG.COLOR_GOLD : CONFIG.COLOR_MUTED;
    ctx.lineWidth = lit ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(lx, lanternY + 10, 30, 36, 12);
    ctx.fill();
    ctx.stroke();

    // Lantern glow if lit
    if (lit) {
      ctx.shadowColor = CONFIG.COLOR_GOLD;
      ctx.shadowBlur = 10;
      ctx.fillStyle = CONFIG.COLOR_CREAM;
      ctx.fillRect(lx + 10, lanternY + 20, 10, 16);
      ctx.shadowBlur = 0;
    }
  }

  // --- TIME REMAINING ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('TIME REMAINING', panelX + 20, panelY + 185);

  const rawTime = typeof gameState.timeRemaining === 'number' && !isNaN(gameState.timeRemaining) ? gameState.timeRemaining : CONFIG.ROUND_DURATION;
  const timeLeft = Math.max(0, Math.ceil(rawTime));
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  ctx.fillStyle = timeLeft <= 15 ? '#f87171' : CONFIG.COLOR_TEXT;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(timeStr, panelX + 20, panelY + 215);

  // --- TYPED BUFFER BOX ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('CURRENT WORD', panelX + 20, panelY + 255);

  const boxX = panelX + 20;
  const boxY = panelY + 268;
  const boxW = 200;
  const boxH = 46;

  ctx.fillStyle = '#0b1329';
  ctx.strokeStyle = currentTypedBuffer && currentTypedBuffer.length > 0 ? CONFIG.COLOR_TEAL : CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = currentTypedBuffer && currentTypedBuffer.length > 0 ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  
  const displayBuf = (currentTypedBuffer || '').toUpperCase();
  ctx.fillText(displayBuf || 'Type letters...', boxX + 14, boxY + boxH / 2);

  // Blinking cursor
  if (Math.floor(Date.now() / 400) % 2 === 0 && gameState.state === 'playing') {
    const textWidth = ctx.measureText(displayBuf).width;
    ctx.fillStyle = CONFIG.COLOR_TEAL;
    ctx.fillRect(boxX + 16 + textWidth, boxY + 12, 2, 22);
  }
  ctx.textBaseline = 'alphabetic';

  // --- BEST WORD STAT ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('BEST WORD', panelX + 20, panelY + 338);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 18px system-ui, sans-serif';
  const bestWordStr = gameState.bestWord ? `${gameState.bestWord.toUpperCase()} (${gameState.bestWordLength || gameState.bestWord.length}L)` : 'NONE';
  ctx.fillText(bestWordStr, panelX + 20, panelY + 365);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  const wordsCount = typeof gameState.wordsFormedCount === 'number' && !isNaN(gameState.wordsFormedCount) ? gameState.wordsFormedCount : 0;
  ctx.fillText(`Words Formed: ${wordsCount}`, panelX + 20, panelY + 398);

  // Message feedback or instructions
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Chain Rule: share a letter with last word!', panelX + 20, panelY + 428);
  ctx.fillText('Press ESC or Backspace to clear buffer.', panelX + 20, panelY + 450);
  ctx.fillText('Type words from drifting rafts to score.', panelX + 20, panelY + 472);
}

export function renderChainPanel(ctx, gameState, rafts) {
  const panelX = CONFIG.RIVER_X;
  const panelY = CONFIG.CANVAS_HEIGHT - 65;
  const panelW = CONFIG.RIVER_WIDTH;
  const panelH = 55;

  ctx.fillStyle = 'rgba(19, 28, 56, 0.95)';
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 8);
  ctx.fill();
  ctx.stroke();

  if (!gameState.lastWord) {
    ctx.fillStyle = CONFIG.COLOR_MUTED;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CHAIN RULE PANEL', panelX + 15, panelY + 20);

    ctx.fillStyle = CONFIG.COLOR_GOLD;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('First word: any valid word! (Chain multiplier starts at x1)', panelX + 15, panelY + 38);
  } else {
    ctx.fillStyle = CONFIG.COLOR_MUTED;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CHAIN RULE PANEL', panelX + 15, panelY + 20);

    ctx.fillStyle = CONFIG.COLOR_TEXT;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`Last Word: ${gameState.lastWord.toUpperCase()}`, panelX + 145, panelY + 20);

    // Show shared letters highlight preview if typing
    const sharedCount = getSharedLettersCount(gameState.currentTypedBuffer || '', gameState.lastWord);
    ctx.fillStyle = sharedCount > 0 ? CONFIG.COLOR_TEAL : CONFIG.COLOR_GOLD;
    const mult = typeof gameState.multiplier === 'number' && !isNaN(gameState.multiplier) ? gameState.multiplier : 1;
    ctx.fillText(`(Share ≥ 1 letter · Multiplier: x${mult})`, panelX + 15, panelY + 40);
  }

  // Draw Golden Thread connecting last word rafts if available
  if (gameState.lastWordRafts && gameState.lastWordRafts.length > 0) {
    ctx.save();
    ctx.strokeStyle = CONFIG.COLOR_GOLD;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    
    const srcX = panelX + panelW / 2;
    const srcY = panelY;
    
    for (const r of gameState.lastWordRafts) {
      if (!r.sinking) {
        const destX = r.x + r.width / 2;
        const destY = r.y + r.height / 2;
        
        ctx.beginPath();
        ctx.moveTo(srcX, srcY);
        ctx.bezierCurveTo(srcX, srcY - 80, destX, destY + 80, destX, destY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
