/* The walking controls of the game: which way the player is asking to go. A tap is one step and is never lost, and with several arrows down the newest one leads. */

// An arrow has to stay down this long before one step turns into a walk, so a short tap is exactly one step.
const HOLD = 230;
// The spot in the middle of the pad that means nothing, as a share of its size.
const DEAD = 0.08;
// A thumb near a corner wobbles, so the arrow it is already on keeps it until it has clearly moved to another.
const GRIP = 1.4;

// Where on the pad a thumb is. Every place outside the middle belongs to an arrow, the gaps and corners too.
export const aim = (x, y, { left, top, width, height }, was = '') => {
  const dx = (x - left) / width - 0.5, dy = (y - top) / height - 0.5;
  if (Math.hypot(dx, dy) < DEAD) return '';
  const lean = was === 'left' || was === 'right' ? GRIP : was ? 1 / GRIP : 1;
  if (Math.abs(dx) * lean > Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
};

export function steering() {
  let down = [], tapped = '', path = [];
  const release = (id) => { down = down.filter((d) => d.id !== id); };
  return {
    release,
    press(id, way, now) {
      const old = down.find((d) => d.id === id);
      if (old && old.way === way) return;
      release(id);
      down.push({ id, way, since: now });
      tapped = way;
      path = [];
    },
    // Walk a whole way by itself. Any arrow takes the wheel back.
    follow(ways) { path = [...(ways || [])]; },
    // Forget everything. An arrow that is still down has to be pressed again, so nobody walks out of a conversation by accident.
    clear() { down = []; tapped = ''; path = []; },
    // The next step, asked for once the last one is finished.
    next(now) {
      const way = tapped, last = down.at(-1);
      tapped = '';
      if (way || !last) return way || path.shift() || '';
      return now - last.since >= HOLD ? last.way : '';
    }
  };
}

// Thumbs on the pad. A thumb may slide from one arrow to the next without lifting, and only its own lift lets go.
export function thumbs(pad, steer, isBusy) {
  const on = new Map();
  const show = () => pad.querySelectorAll('[data-way-to]').forEach((b) => b.classList.toggle('down', [...on.values()].includes(b.dataset.wayTo)));
  const point = (e) => {
    const way = aim(e.clientX, e.clientY, pad.getBoundingClientRect(), on.get(e.pointerId));
    // A thumb resting on the same arrow is not a new press, or the end of a conversation would start it again.
    if (!way || on.get(e.pointerId) === way) return;
    on.set(e.pointerId, way);
    show();
    if (!isBusy()) steer.press(e.pointerId, way, performance.now());
  };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); point(e); });
  pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) point(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => pad.addEventListener(name, (e) => { on.delete(e.pointerId); steer.release(e.pointerId); show(); }));
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}
