import { CONFIG } from './config.js';

export function renderGameScene(ctx, gameState, rafts, particleManager) {
  // Clear background
  ctx.fillStyle = CONFIG.COLOR_BG;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // --- RIVER BANKS & GRASS/ROCKS ---
  // Left bank
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(CONFIG.RIVER_X, 0);
  ctx.lineTo(CONFIG.RIVER_X - 10, CONFIG.CANVAS_HEIGHT);
  ctx.lineTo(0, CONFIG.CANVAS_HEIGHT);
  ctx.fill();

  // Right bank
  const rightBankX = CONFIG.RIVER_X + CONFIG.RIVER_WIDTH;
  ctx.beginPath();
  ctx.moveTo(rightBankX, 0);
  ctx.lineTo(CONFIG.CANVAS_WIDTH, 0);
  ctx.lineTo(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  ctx.lineTo(rightBankX + 10, CONFIG.CANVAS_HEIGHT);
  ctx.fill();

  // --- WINDING RIVER WATER ---
  ctx.fillStyle = CONFIG.COLOR_WATER;
  ctx.beginPath();
  ctx.moveTo(CONFIG.RIVER_X, 0);
  ctx.bezierCurveTo(
    CONFIG.RIVER_X - 30, CONFIG.CANVAS_HEIGHT * 0.33,
    CONFIG.RIVER_X + 40, CONFIG.CANVAS_HEIGHT * 0.66,
    CONFIG.RIVER_X, CONFIG.CANVAS_HEIGHT
  );
  ctx.lineTo(rightBankX, CONFIG.CANVAS_HEIGHT);
  ctx.bezierCurveTo(
    rightBankX + 40, CONFIG.CANVAS_HEIGHT * 0.66,
    rightBankX - 30, CONFIG.CANVAS_HEIGHT * 0.33,
    rightBankX, 0
  );
  ctx.closePath();
  ctx.fill();

  // River water current lines / ripples
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.lineWidth = 2;
  const time = performance.now() * 0.002;
  for (let i = 0; i < 6; i++) {
    const ry = (i * 90 + (time * 40) % 540) % 540;
    ctx.beginPath();
    ctx.moveTo(CONFIG.RIVER_X + 80 + Math.sin(ry * 0.05 + time) * 40, ry);
    ctx.quadraticCurveTo(
      CONFIG.RIVER_X + CONFIG.RIVER_WIDTH / 2, ry + 20,
      CONFIG.RIVER_X + CONFIG.RIVER_WIDTH - 80 + Math.cos(ry * 0.05) * 40, ry + 40
    );
    ctx.stroke();
  }

  // --- WATERFALL AT BOTTOM ---
  const wfY = CONFIG.WATERFALL_Y;
  ctx.fillStyle = CONFIG.COLOR_WATERFALL;
  ctx.fillRect(CONFIG.RIVER_X, wfY, CONFIG.RIVER_WIDTH, 20);

  // Waterfall foam and mist animation
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let i = 0; i < 15; i++) {
    const fx = CONFIG.RIVER_X + (i * 40 + Math.sin(time * 5 + i) * 15) % CONFIG.RIVER_WIDTH;
    const fy = wfY + 5 + Math.cos(time * 8 + i) * 8;
    ctx.beginPath();
    ctx.arc(fx, fy, 4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // --- RAFTS & LETTER TILES ---
  for (const r of rafts) {
    ctx.save();
    ctx.translate(r.x + r.width / 2, r.y + r.height / 2);
    ctx.rotate(r.tilt);
    
    if (r.sinking) {
      ctx.globalAlpha = Math.max(0, 1 - r.sinkProgress);
      ctx.scale(1 - r.sinkProgress * 0.3, 1 - r.sinkProgress * 0.3);
    }

    // Wooden Raft Logs
    ctx.fillStyle = CONFIG.COLOR_WOOD;
    ctx.strokeStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-r.width / 2, -r.height / 2, r.width, r.height, 6);
    ctx.fill();
    ctx.stroke();

    // Raft plank lines
    ctx.strokeStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r.width / 2 + 8, -r.height / 2);
    ctx.lineTo(-r.width / 2 + 8, r.height / 2);
    ctx.moveTo(r.width / 2 - 8, -r.height / 2);
    ctx.lineTo(r.width / 2 - 8, r.height / 2);
    ctx.stroke();

    // Parchment Letter Tile on Raft
    const tileW = 34;
    const tileH = 34;
    ctx.fillStyle = CONFIG.COLOR_CREAM;
    ctx.strokeStyle = CONFIG.COLOR_CREAM_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-tileW / 2, -tileH / 2, tileW, tileH, 4);
    ctx.fill();
    ctx.stroke();

    // Letter
    ctx.fillStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.letter, 0, 1);

    ctx.restore();
  }
}
