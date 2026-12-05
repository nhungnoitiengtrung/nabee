// js/world/fx-canvas.js — S32: Pure 2D Canvas Particle & Tap Ripple Renderer

export function createFxCanvas(canvasEl, game) {
  const ctx = canvasEl.getContext('2d');
  const particles = [];
  const ripples = [];
  let activePresetId = 'ink_petals';
  let rafId = null;

  function resize() {
    const parent = canvasEl.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    canvasEl.width = Math.max(1, Math.floor(rect.width));
    canvasEl.height = Math.max(1, Math.floor(rect.height));
  }

  function setPreset(presetId) {
    if (presetId) activePresetId = presetId;
  }

  function spawnRipple(x, y) {
    ripples.push({ x, y, r: 6, life: 1 });
  }

  function spawnBurst(x, y, count = 16, colors = ['#34d399', '#fbbf24', '#ffffff']) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = 1.4 + Math.random() * 3.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        r: 2.2 + Math.random() * 3.0,
        life: 1,
        decay: 0.022 + Math.random() * 0.016,
        color: colors[i % colors.length]
      });
    }
  }

  function tick() {
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);

    const preset = game.registry('fx').get(activePresetId);
    if (preset && particles.length < 65 && Math.random() < (preset.spawnRate || 0.08)) {
      const p = preset.spawn(w, h);
      p.color = preset.colors[Math.floor(Math.random() * preset.colors.length)];
      particles.push(p);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 1.8;
      rp.life -= 0.045;
      if (rp.life <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(52, 211, 153, ${(rp.life * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0 || p.y < -24 || p.y > h + 24) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    resize();
    globalThis.addEventListener('resize', resize);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function destroy() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    globalThis.removeEventListener('resize', resize);
  }

  return { start, destroy, resize, setPreset, spawnRipple, spawnBurst };
}
