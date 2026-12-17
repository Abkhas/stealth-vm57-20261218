// THE APRICOT COURTYARD — game loop.
// Steal the $1,080 sun opal and reach EXIT unseen. Shade is safety,
// but each sun drags it east; wardens remember, then hunt the wrong arch.
// WARY fills in a cone, decays in shade. Three medals per level:
// unseen, under par, no tricks. 384 levels, 1,152 medals, 20 cover kinds.
import { makeLevel, maxSight, inShade, blockedByProp, BOARD } from './world.js';
import { forecast } from './forecast.js';
import { draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';

let courtyard = 21, sun = 4; // level 173 on the cover
let level = makeLevel(courtyard, sun);
let player = { ...level.start };
let t = 6.2, wary = 0, hasPrize = false, won = false, caught = 0;
let coins = 3, parasols = 2, bells = 1, tricksUsed = 0;
let message = 'Wary 76% → 18% in 6.0s in shade.';
let hotWarden = 0;
const keys = new Set();

// Deterministic screenshot states: real renders of this same code.
if (shot === 'cover') { player = { x: 430, y: 300 }; t = 25.5; wary = 0.38; }
if (shot === 'play') { player = { x: 366, y: 322 }; t = 14.6; wary = 0.12; }
if (shot === 'nearmiss') {
  player = { x: 486, y: 196 }; t = 17.8; wary = 0.76; hasPrize = true;
  message = 'Wary 76% → 18% — break the cone, shade cools you.';
}
if (shot === 'win') {
  player = { x: 586, y: 122 }; t = 24.5; wary = 0.04; hasPrize = true; won = true;
  message = 'UNSEEN + UNDER PAR + NO TRICKS — 3 medals.';
}

addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key === ' ' && coins > 0) { coins--; tricksUsed++; wary = Math.max(0, wary - 0.35); message = 'Coin tossed — wardens turn to the fountain.'; }
  if (e.key.toLowerCase() === 'q' && parasols > 0) { parasols--; tricksUsed++; wary = Math.max(0, wary - 0.5); message = 'Parasol up — portable shade for 4s.'; }
  if (e.key.toLowerCase() === 'e' && !hasPrize &&
      Math.hypot(player.x - level.prize.x, player.y - level.prize.y) < 46) {
    hasPrize = true; message = 'Opal taken. Now EXIT — wary decays only in shade.';
  }
  if (['1', '2', '3'].includes(e.key)) message = `Route ${e.key} chosen — follow the forecast, watch the cones.`;
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function clock(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot && !won) {
    t += dt;
    const sneak = keys.has('shift');
    const speed = sneak ? 62 : 122;
    const dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    const next = {
      x: Math.max(24, Math.min(BOARD.w - 24, player.x + dx * speed * dt)),
      y: Math.max(24, Math.min(BOARD.h - 24, player.y + dy * speed * dt)),
    };
    if (!blockedByProp(level, next)) player = next;
    const seen = maxSight(level, t, player) * (sneak ? 0.55 : 1);
    if (seen > 0.05) wary = Math.min(1, wary + seen * dt * 0.85);
    else wary = Math.max(0, wary - dt * (inShade(level, player) ? 0.16 : 0.07)); // WARY decay
    if (wary >= 1) {
      caught++; wary = 0.18; player = { ...level.start };
      message = `Caught ${caught}× — wary resets to 18%, the opal toll is $${44 * caught}.`;
    }
    if (hasPrize && Math.hypot(player.x - level.exit.x, player.y - level.exit.y) < 42) {
      won = true;
      const medals = 1 + (t < level.par ? 1 : 0) + (tricksUsed === 0 ? 1 : 0);
      message = `UNSEEN — ${medals} medal${medals > 1 ? 's' : ''} banked. Press N for the next courtyard.`;
    }
    if (keys.has('n') && won) {
      courtyard = (courtyard + 1) % 48; sun = (sun + 1) % 8;
      level = makeLevel(courtyard, sun); player = { ...level.start };
      t = 0; wary = 0; hasPrize = false; won = false; tricksUsed = 0;
      coins = 3; parasols = 2; bells = 1;
    }
  }
  draw(ctx, {
    level, t, player, wary, hasPrize, hotWarden, coins, parasols, bells,
    forecast: forecast(level, t, player, hasPrize),
    message, clock: clock(t),
  });
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
