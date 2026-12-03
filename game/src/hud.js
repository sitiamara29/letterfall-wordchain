import { CONFIG } from './config.js';

export function renderHUD(ctx, gameState, currentTypedBuffer) {
  const panelX = 680;
  const panelY = 20;
  const panelW = 260;
  const panelH = 500;

  // HUD Side Panel Background
  ctx.fillStyle = CONFIG.COLOR_PANEL;
  ctx.strokeStyle = CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 10);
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
  ctx.fillText('LIVES', panelX + 20, panelY + 110);

  const lanternY = panelY + 125;
  for (let i = 0; i < CONFIG.INITIAL_LIVES; i++) {
    const lx = panelX + 20 + i * 45;
    const lit = i < gameState.lives;
    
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

  // --- TIMER ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('TIME REMAINING', panelX + 20, panelY + 195);

  const timeLeft = Math.max(0, Math.ceil(gameState.timeRemaining));
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

  ctx.fillStyle = timeLeft <= 15 ? '#f87171' : CONFIG.COLOR_TEXT;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(timeStr, panelX + 20, panelY + 228);

  // --- TYPED BUFFER BOX ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('CURRENT WORD (ENTER TO SUBMIT)', panelX + 20, panelY + 270);

  const boxX = panelX + 20;
  const boxY = panelY + 285;
  const boxW = 220;
  const boxH = 50;

  ctx.fillStyle = '#0b1329';
  ctx.strokeStyle = currentTypedBuffer.length > 0 ? CONFIG.COLOR_TEAL : CONFIG.COLOR_PANEL_BORDER;
  ctx.lineWidth = currentTypedBuffer.length > 0 ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  // Typed Letters
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = CONFIG.COLOR_TEXT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  
  const displayBuf = currentTypedBuffer.toUpperCase();
  ctx.fillText(displayBuf || 'Type letters...', boxX + 15, boxY + boxH / 2);

  // Blinking cursor
  if (Math.floor(Date.now() / 400) % 2 === 0 && gameState.state === 'playing') {
    const textWidth = ctx.measureText(displayBuf).width;
    ctx.fillStyle = CONFIG.COLOR_TEAL;
    ctx.fillRect(boxX + 18 + textWidth, boxY + 14, 2, 22);
  }
  ctx.textBaseline = 'alphabetic';

  // --- BEST WORD STAT ---
  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('BEST WORD', panelX + 20, panelY + 365);

  ctx.fillStyle = CONFIG.COLOR_GOLD;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(gameState.bestWord ? gameState.bestWord.toUpperCase() + ` (${gameState.bestWordLength})` : 'NONE', panelX + 20, panelY + 395);

  ctx.fillStyle = CONFIG.COLOR_MUTED;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Words Formed: ${gameState.wordsFormedCount}`, panelX + 20, panelY + 430);
}
