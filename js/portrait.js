/* Sparks rising from Player One's open hand. Gemini Frank's emitter, Thursday, December 31st, 2026.
   Twenty eight motes, gold and violet, drawn on a canvas over the painting. It rests when the painting is off screen and never runs for anyone who asked for less motion. */
const canvas = document.querySelector('.ks-sparks');
const stage = canvas && canvas.closest('.figure');
// Where the palm sits in the painting, as a share of its width and height.
const PALM = { x: 0.56, y: 0.66 };

if (canvas && stage && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, inView = false;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const spawn = (seeded) => {
    const fromPalm = Math.random() < 0.78;
    return {
      x: fromPalm ? w * (PALM.x - 0.1 + Math.random() * 0.2) : w * (0.14 + Math.random() * 0.72),
      y: fromPalm ? h * (PALM.y - 0.05 + Math.random() * 0.1) : (seeded ? Math.random() * h * 0.75 : h * 0.75),
      vx: (Math.random() - 0.5) * 0.28, vy: -(0.28 + Math.random() * 0.55),
      r: fromPalm ? 0.9 + Math.random() * 1.9 : 0.7 + Math.random() * 1.2,
      life: seeded ? Math.random() : 0, maxLife: 0.75 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2, violet: Math.random() < 0.38
    };
  };
  resize();
  addEventListener('resize', resize, { passive: true });
  const motes = Array.from({ length: 28 }, () => spawn(true));
  const tick = () => {
    if (inView && w > 0 && h > 0) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      motes.forEach((p, i) => {
        p.life += 0.008; p.phase += 0.045;
        p.x += p.vx + Math.sin(p.phase) * 0.22; p.y += p.vy;
        if (p.life >= p.maxLife || p.y < 8) { motes[i] = spawn(false); return; }
        const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.85, rgb = p.violet ? '196, 132, 252' : '255, 218, 138';
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        glow.addColorStop(0, 'rgba(255, 250, 235, ' + alpha.toFixed(2) + ')');
        glow.addColorStop(0.35, 'rgba(' + rgb + ', ' + (alpha * 0.8).toFixed(2) + ')');
        glow.addColorStop(1, 'rgba(' + rgb + ', 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2); ctx.fill();
      });
    }
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; if (inView && !w) resize(); }, { threshold: 0.05 }).observe(stage);
  requestAnimationFrame(tick);
}
