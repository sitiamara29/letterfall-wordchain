import { CONFIG } from './config.js';

export function renderGameScene(ctx, gameState, rafts, particleManager) {
  // Clear background
  ctx.fillStyle = CONFIG.COLOR_BG;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // --- RIVER BANKS & GRASSY REEDS ---
  const time = performance.now() * 0.002;

  // Left bank
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(CONFIG.RIVER_X, 0);
  ctx.lineTo(CONFIG.RIVER_X - 12, CONFIG.CANVAS_HEIGHT);
  ctx.lineTo(0, CONFIG.CANVAS_HEIGHT);
  ctx.fill();

  // Left grassy edge & reeds
  ctx.fillStyle = CONFIG.COLOR_GRASS;
  for (let y = 10; y < CONFIG.CANVAS_HEIGHT; y += 45) {
    ctx.fillRect(CONFIG.RIVER_X - 6, y, 8, 22);
    ctx.strokeStyle = CONFIG.COLOR_REED;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CONFIG.RIVER_X - 2, y + 10);
    ctx.lineTo(CONFIG.RIVER_X - 8 + Math.sin(time + y) * 4, y - 10);
    ctx.stroke();
  }

  // Right bank
  const rightBankX = CONFIG.RIVER_X + CONFIG.RIVER_WIDTH;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(rightBankX, 0);
  ctx.lineTo(CONFIG.CANVAS_WIDTH, 0);
  ctx.lineTo(CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  ctx.lineTo(rightBankX + 12, CONFIG.CANVAS_HEIGHT);
  ctx.fill();

  // Right grassy edge & reeds
  ctx.fillStyle = CONFIG.COLOR_GRASS;
  for (let y = 30; y < CONFIG.CANVAS_HEIGHT; y += 45) {
    ctx.fillRect(rightBankX - 2, y, 8, 22);
    ctx.strokeStyle = CONFIG.COLOR_REED;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rightBankX + 2, y + 10);
    ctx.lineTo(rightBankX + 8 + Math.cos(time + y) * 4, y - 10);
    ctx.stroke();
  }

  // --- WINDING RIVER WATER ---
  ctx.fillStyle = CONFIG.COLOR_WATER;
  ctx.beginPath();
  ctx.moveTo(CONFIG.RIVER_X, 0);
  ctx.bezierCurveTo(
    CONFIG.RIVER_X - 35, CONFIG.CANVAS_HEIGHT * 0.33,
    CONFIG.RIVER_X + 45, CONFIG.CANVAS_HEIGHT * 0.66,
    CONFIG.RIVER_X, CONFIG.CANVAS_HEIGHT
  );
  ctx.lineTo(rightBankX, CONFIG.CANVAS_HEIGHT);
  ctx.bezierCurveTo(
    rightBankX + 45, CONFIG.CANVAS_HEIGHT * 0.66,
    rightBankX - 35, CONFIG.CANVAS_HEIGHT * 0.33,
    rightBankX, 0
  );
  ctx.closePath();
  ctx.fill();

  // Animated river current ripples / ripple bands
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const ry = (i * 70 + (time * 45) % CONFIG.CANVAS_HEIGHT) % CONFIG.CANVAS_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(CONFIG.RIVER_X + 60 + Math.sin(ry * 0.04 + time) * 50, ry);
    ctx.quadraticCurveTo(
      CONFIG.RIVER_X + CONFIG.RIVER_WIDTH / 2, ry + 25,
      CONFIG.RIVER_X + CONFIG.RIVER_WIDTH - 60 + Math.cos(ry * 0.04) * 50, ry + 35
    );
    ctx.stroke();
  }

  // --- WATERFALL AT BOTTOM ---
  const wfY = CONFIG.WATERFALL_Y;
  ctx.fillStyle = CONFIG.COLOR_WATERFALL;
  ctx.fillRect(CONFIG.RIVER_X, wfY, CONFIG.RIVER_WIDTH, 24);

  // Animated falling water stripes & mist
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 20; i++) {
    const fx = CONFIG.RIVER_X + (i * 32 + Math.sin(time * 6 + i) * 18) % CONFIG.RIVER_WIDTH;
    const fy = wfY + 6 + Math.cos(time * 10 + i) * 10;
    ctx.beginPath();
    ctx.arc(fx, fy, 3.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // --- RAFTS & PARCHMENT LETTER TILES ---
  for (const r of rafts) {
    ctx.save();
    ctx.translate(r.x + r.width / 2, r.y + r.height / 2);
    ctx.rotate(r.tilt);
    
    if (r.sinking) {
      ctx.globalAlpha = Math.max(0, 1 - r.sinkProgress);
      ctx.scale(1 - r.sinkProgress * 0.35, 1 - r.sinkProgress * 0.35);
    }

    // Wooden Raft Logs with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = CONFIG.COLOR_WOOD;
    ctx.strokeStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-r.width / 2, -r.height / 2, r.width, r.height, 8);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Raft plank lines
    ctx.strokeStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r.width / 2 + 10, -r.height / 2);
    ctx.lineTo(-r.width / 2 + 10, r.height / 2);
    ctx.moveTo(r.width / 2 - 10, -r.height / 2);
    ctx.lineTo(r.width / 2 - 10, r.height / 2);
    ctx.stroke();

    // Parchment Letter Tile with serif letter & soft shadow
    const tileW = 36;
    const tileH = 36;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = CONFIG.COLOR_CREAM;
    ctx.strokeStyle = CONFIG.COLOR_CREAM_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-tileW / 2, -tileH / 2, tileW, tileH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Serif Letter
    ctx.fillStyle = CONFIG.COLOR_WOOD_DARK;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.letter, 0, 1);

    ctx.restore();
  }
}
