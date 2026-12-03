import { CONFIG } from './config.js';
import { getSharedLettersCount } from './words.js';

export function renderHUD(ctx, gameState, currentTypedBuffer) {
  const panelX = CONFIG.RIVER_X + CONFIG.RIVER_WIDTH + 20;
  const panelY = 20;
  const panelW = 260;
  const panelH = 500;

  // HUD Background Panel
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 12);
  ctx.fill();
  ctx.stroke();

  // --- SCORE & MULTIPLIER ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', panelX + 20, panelY + 35);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(gameState.score.toLocaleString(), panelX + 20, panelY + 68);

  // Multiplier Badge
  if (gameState.multiplier > 1) {
    ctx.fillStyle = CONFIG.COLOR_TEAL;
    ctx.beginPath();
    ctx.roundRect(panelX + 170, panelY + 40, 70, 30, 6);
    ctx.fill();
    ctx.fillStyle = CONFIG.COLOR_NAVY;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${gameState.multiplier}`, panelX + 205, panelY + 61);
    ctx.textAlign = 'left';
  }

  // --- LIVES (PAPER LANTERNS) ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('PAPER LANTERNS (LIVES)', panelX + 20, panelY + 110);

  const lanternY = panelY + 122;
  for (let i = 0; i < CONFIG.INITIAL_LIVES; i++) {
    const lx = panelX + 20 + i * 55;
    const lit = i < gameState.lives;
    
    // Hanger line
    ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + 15, lanternY);
    ctx.lineTo(lx + 15, lanternY + 8);
    ctx.stroke();

    // Lantern body
    ctx.fillStyle = lit ? CONFIG.COLOR_LANTERN_LIT : CONFIG.COLOR_LANTERN_OFF;
    ctx.strokeStyle = lit ? CONFIG.COLOR_GOLD : CONFIG.COLOR_MUTED;
    ctx.lineWidth = lit ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(lx, lanternY + 8, 30, 34, 10);
    ctx.fill();
    ctx.stroke();

    if (lit) {
      ctx.shadowColor = CONFIG.COLOR_GOLD;
      ctx.shadowBlur = 8;
      ctx.fillStyle = CONFIG.COLOR_CREAM;
      ctx.fillRect(lx + 10, lanternY + 16, 10, 16);
      ctx.shadowBlur = 0;
    }
  }

  // --- TIMER ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('TIME REMAINING', panelX + 20, panelY + 185);

  const timeLeft = Math.max(0, Math.ceil(gameState.timeRemaining));
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  ctx.fillStyle = timeLeft <= 15 ? '#f87171' : CONFIG.COLOR_TEXT;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(timeStr, panelX + 20, panelY + 218);

  // --- TYPED BUFFER BOX ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('CURRENT WORD (ENTER TO SUBMIT)', panelX + 20, panelY + 258);

  const boxX = panelX + 20;
  const boxY = panelY + 273;
  const boxW = 220;
  const boxH = 46;

  ctx.fillStyle = '#0b1329';
  ctx.strokeStyle = currentTypedBuffer.length > 0 ? CONFIG.COLOR_TEAL : CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = currentTypedBuffer.length > 0 ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  
  const displayBuf = currentTypedBuffer.toUpperCase();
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
  ctx.fillText('BEST WORD', panelX + 20, panelY + 345);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(gameState.bestWord ? `${gameState.bestWord.toUpperCase()} (${gameState.bestWordLength}L)` : 'NONE', panelX + 20, panelY + 372);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Words Formed: ${gameState.wordsFormedCount}`, panelX + 20, panelY + 410);

  // Message feedback or instructions
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Chain Rule: share a letter with last word!', panelX + 20, panelY + 440);
  ctx.fillText('Press ESC or Backspace to clear buffer.', panelX + 20, panelY + 462);
}

export function renderChainPanel(ctx, gameState, rafts) {
  const panelX = CONFIG.RIVER_X;
  const panelY = CONFIG.CANVAS_HEIGHT - 55;
  const panelW = CONFIG.RIVER_WIDTH;
  const panelH = 50;

  ctx.fillStyle = 'rgba(19, 28, 56, 0.92)';
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHAIN RULE PANEL:', panelX + 15, panelY + 20);

  if (!gameState.lastWord) {
    ctx.fillStyle = CONFIG.COLOR_GOLD;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('First word: any valid word! (Chain multiplier starts at x1)', panelX + 140, panelY + 20);
  } else {
    ctx.fillStyle = CONFIG.COLOR_TEXT;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`Last Word: ${gameState.lastWord.toUpperCase()}`, panelX + 140, panelY + 20);

    // Show shared letters highlight preview if typing
    const sharedCount = getSharedLettersCount(gameState.currentTypedBuffer || '', gameState.lastWord);
    ctx.fillStyle = sharedCount > 0 ? CONFIG.COLOR_TEAL : CONFIG.COLOR_GOLD;
    ctx.fillText(`(Share ≥ 1 letter &bull; Multiplier: x${gameState.multiplier})`, panelX + 370, panelY + 20);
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
