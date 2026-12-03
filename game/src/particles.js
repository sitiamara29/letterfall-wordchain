export class ParticleManager {
  constructor() {
    this.particles = [];
  }

  spawnSplash(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI + Math.PI; // upward arc
      const speed = 40 + Math.random() * 80;
      this.particles.push({
        type: 'splash',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        alpha: 1,
        life: 0.6 + Math.random() * 0.4
      });
    }
  }

  spawnScorePopup(x, y, text) {
    this.particles.push({
      type: 'text',
      x,
      y,
      text,
      color: '#fbbf24',
      vy: -40,
      alpha: 1,
      life: 0.9
    });
  }

  spawnBonusPopup(x, y, text) {
    this.particles.push({
      type: 'bonus',
      x,
      y,
      text,
      color: '#2dd4bf',
      vy: -50,
      alpha: 1,
      life: 1.2
    });
  }

  spawnWordPop(x, y, word) {
    this.particles.push({
      type: 'word',
      x,
      y,
      text: word.toUpperCase(),
      color: '#fef3c7',
      vy: -35,
      alpha: 1,
      life: 0.8
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.type === 'splash') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 150 * dt; // gravity
        p.alpha = Math.max(0, p.life);
      } else {
        p.y += p.vy * dt;
        p.alpha = Math.max(0, p.life);
      }
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      
      if (p.type === 'splash') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'text') {
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      } else if (p.type === 'bonus') {
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.shadowColor = '#2dd4bf';
        ctx.shadowBlur = 10;
        ctx.fillText(p.text, p.x, p.y);
        ctx.shadowBlur = 0;
      } else if (p.type === 'word') {
        ctx.font = 'bold 16px Georgia, serif';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  }
}
