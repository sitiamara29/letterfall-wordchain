export function createParticleManager() {
  let particles = [];
  let screenShakeTimer = 0;
  let screenShakeIntensity = 0;

  function add(type, x, y, textOrLetter) {
    if (type === 'splash') {
      for (let i = 0; i < 8; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 30 + Math.random() * 60;
        particles.push({
          type: 'splashParticle',
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 2 + Math.random() * 3,
          alpha: 1,
          life: 0.4 + Math.random() * 0.3
        });
      }
      // Add a ripple ring
      particles.push({
        type: 'ripple',
        x: x,
        y: y,
        radius: 10,
        maxRadius: 45,
        alpha: 0.8,
        life: 0.6
      });
    } else if (type === 'popup') {
      particles.push({
        type: 'popup',
        x: x,
        y: y,
        vy: -40,
        text: textOrLetter,
        alpha: 1,
        life: 0.8
      });
    } else if (type === 'sparkle') {
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 80;
        particles.push({
          type: 'sparkleParticle',
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 3 + Math.random() * 3,
          color: '#fbbf24',
          alpha: 1,
          life: 0.6
        });
      }
      particles.push({
        type: 'popup',
        x: x,
        y: y - 10,
        vy: -50,
        text: textOrLetter,
        alpha: 1,
        life: 1.0,
        color: '#fbbf24'
      });
    }
  }

  function triggerShake(intensity = 6, duration = 0.3) {
    screenShakeIntensity = intensity;
    screenShakeTimer = duration;
  }

  function update(dt) {
    if (screenShakeTimer > 0) {
      screenShakeTimer -= dt;
      if (screenShakeTimer <= 0) {
        screenShakeIntensity = 0;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      if (p.type === 'splashParticle') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 100 * dt; // gravity
        p.alpha = Math.max(0, p.life / 0.7);
      } else if (p.type === 'sparkleParticle') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = Math.max(0, p.life / 0.6);
      } else if (p.type === 'ripple') {
        p.radius += (p.maxRadius - p.radius) * dt * 4;
        p.alpha = Math.max(0, p.life / 0.6);
      } else if (p.type === 'popup') {
        p.y += p.vy * dt;
        p.alpha = Math.max(0, p.life / 0.8);
      }
    }
  }

  function render(ctx) {
    ctx.save();
    if (screenShakeTimer > 0) {
      const offsetX = (Math.random() - 0.5) * screenShakeIntensity;
      const offsetY = (Math.random() - 0.5) * screenShakeIntensity;
      ctx.translate(offsetX, offsetY);
    }

    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.type === 'splashParticle') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'sparkleParticle') {
        ctx.fillStyle = p.color || '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ripple') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'popup') {
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.fillStyle = p.color || '#2dd4bf';
        ctx.strokeStyle = '#0b1329';
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  return {
    add,
    triggerShake,
    update,
    render
  };
}
