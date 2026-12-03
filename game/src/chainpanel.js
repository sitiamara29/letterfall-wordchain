import { CONFIG } from './config.js';
import { getSharedLetterIndices } from './words.js';

export function renderChainPanel(ctx, gameState, rafts) {
  const panelX = 20;
  const panelY = 20;
  const panelW = 320;
  const panelH = 150;

  // Panel Background
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 10);
  ctx.fill();
  ctx.stroke();

  // Title
  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHAIN RULE & THREAD', panelX + 16, panelY + 25);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('Next word must share at least one letter with:', panelX + 16, panelY + 45);

  // Last Word Display
  if (!gameState.lastWord) {
    ctx.fillStyle = CONFIG.COLOR_TEXT;
    ctx.font = 'italic 15px system-ui, sans-serif';
    ctx.fillText('(No previous word yet - any valid word)', panelX + 16, panelY + 78);
  } else {
    const wordStr = gameState.lastWord.toUpperCase();
    ctx.font = 'bold 22px system-ui, sans-serif';
    
    let startX = panelX + 16;
    let startY = panelY + 82;
    
    for (let i = 0; i < wordStr.length; i++) {
      const char = wordStr[i];
      // Draw tile box for each letter of last word
      ctx.fillStyle = CONFIG.COLOR_CREAM;
      ctx.strokeStyle = CONFIG.COLOR_CREAM_DARK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(startX + i * 32, startY - 20, 26, 28, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = CONFIG.COLOR_WOOD_DARK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(char, startX + i * 32 + 13, startY - 6);
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
    }
  }

  // Chain multiplier status
  ctx.fillStyle = CONFIG.COLOR_TEAL;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(gameState.multiplier > 1 ? `Chain Active! Multiplier: x${gameState.multiplier} (Score Doubled)` : 'Chain Ready &bull; Match any valid word to start', panelX + 16, panelY + 124);

  // Draw Golden Thread connecting last word rafts to screen if available
  if (gameState.lastWordRafts && gameState.lastWordRafts.length > 0) {
    ctx.save();
    ctx.strokeStyle = CONFIG.COLOR_GOLD;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    
    // Source point: Chain panel bottom center
    const srcX = panelX + panelW / 2;
    const srcY = panelY + panelH;
    
    for (const r of gameState.lastWordRafts) {
      if (!r.sinking) {
        const destX = r.x + r.width / 2;
        const destY = r.y + r.height / 2;
        
        ctx.beginPath();
        ctx.moveTo(srcX, srcY);
        // Bezier curve for flowing golden thread
        ctx.bezierCurveTo(srcX, srcY + 100, destX, destY - 100, destX, destY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
