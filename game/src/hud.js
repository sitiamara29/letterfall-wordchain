import { CONFIG } from './config.js';
import { getSharedLettersCount } from './words.js';

export function renderHUD(ctx, gameState, currentTypedBuffer) {
  const panelX = CONFIG.CANVAS_WIDTH - 260;
  const panelY = 20;
  const panelW = 240;
  const panelH = 490;

  // HUD Background Panel
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 10);
  ctx.fill();
  ctx.stroke();

  // --- SCORE & STATS ---
  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LETTERFALL HUD', panelX + 20, panelY + 28);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('SCORE', panelX + 20, panelY + 65);

  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(gameState.score.toLocaleString(), panelX + 20, panelY + 98);

  // Multiplier badge if > 1
  if (gameState.multiplier > 1) {
    ctx.fillStyle = CONFIG.COLOR_TEAL;
    ctx.beginPath();
    ctx.roundRect(panelX + 130, panelY + 70, 80, 28, 6);
    ctx.fill();
    ctx.fillStyle = CONFIG.COLOR_PANEL;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`x${gameState.multiplier} CHAIN`, panelX + 138, panelY + 89);
  }

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Health: ${Math.max(0, gameState.health)} / 100`, panelX + 20, panelY + 135);

  // Health bar
  const barW = 200;
  const barH = 10;
  const healthRatio = Math.max(0, gameState.health) / 100;
  ctx.fillStyle = '#1b263b';
  ctx.beginPath();
  ctx.roundRect(panelX + 20, panelY + 145, barW, barH, 5);
  ctx.fill();

  ctx.fillStyle = healthRatio > 0.3 ? CONFIG.COLOR_TEAL : '#ef4444';
  ctx.beginPath();
  ctx.roundRect(panelX + 20, panelY + 145, barW * healthRatio, barH, 5);
  ctx.fill();

  // --- CURRENT TYPED WORD BOX ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('CURRENT WORD (ENTER TO SUBMIT)', panelX + 20, panelY + 200);

  const boxX = panelX + 20;
  const boxY = panelY + 215;
  const boxW = 200;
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
  ctx.fillText('BEST WORD', panelX + 20, panelY + 295);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(gameState.bestWord ? `${gameState.bestWord.toUpperCase()} (${gameState.bestWordLength}L)` : 'NONE', panelX + 20, panelY + 322);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Words Formed: ${gameState.wordsFormedCount}`, panelX + 20, panelY + 360);

  // Message feedback or instructions
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Chain Rule: share a letter with last word!', panelX + 20, panelY + 410);
  ctx.fillText('Press ESC or Backspace to clear buffer.', panelX + 20, panelY + 432);
  ctx.fillText('Type words from drifting rafts to score.', panelX + 20, panelY + 454);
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
    ctx.fillText(`(Share ≥ 1 letter · Multiplier: x${gameState.multiplier})`, panelX + 15, panelY + 40);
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
