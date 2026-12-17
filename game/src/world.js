// THE APRICOT COURTYARD — world model.
// 48 courtyards x 8 suns = 384 levels. Each level: 3 medals
// (unseen / under par / no tricks) = 1,152 medals. 20 cover kinds.
// The bot proves every level solvable unseen (tools/verify.mjs).

export const COURTYARDS = 48;
export const SUNS = 8;
export const LEVELS = COURTYARDS * SUNS; // 384
export const MEDALS_PER_LEVEL = 3;
export const MEDALS = LEVELS * MEDALS_PER_LEVEL; // 1,152

export const COVER_KINDS = [
  'pergola shade', 'apricot tree', 'fountain spray', 'marble column',
  'lemon planter', 'canvas awning', 'tiled bench', 'water channel',
  'olive hedge', 'clay amphora', 'linen screen', 'arch shadow',
  'orange tree', 'stone balustrade', 'reed mat', 'copper urn',
  'vine trellis', 'cooling pool', 'sack of almonds', 'bell tower shade',
]; // 20

export const WARDEN_NAMES = [
  'Mara Voss', 'Ilya Ren', 'Sana Quill', 'Tomas Hale',
  'Ruth Ember', 'Noor Salim', 'Pavel Ost', 'Lena Marr',
];
export const WARDEN_TELLS = [
  'keys jingle', 'sandals slap', 'hums off-key', 'coughs twice',
  'boots squeak', 'whistles low', 'cane taps stone', 'sighs loudly',
];

// Deterministic RNG so every level, shot and bot run is reproducible.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Scene geometry (logical px inside the 680x440 courtyard board).
export const BOARD = { w: 680, h: 440 };

export function makeLevel(courtyard, sun) {
  const r = rng(courtyard * 131 + sun * 17 + 7);
  const shadeShift = (sun - 3.5) * 26; // the noon sun drags shade east
  const level = {
    courtyard, sun,
    id: courtyard * SUNS + sun + 1,
    par: 46 + Math.floor(r() * 30),
    start: { x: 52, y: 382 },
    exit: { x: 618, y: 66 },
    prize: { x: 548, y: 150, value: 1080, name: 'sun opal' },
    // One big pergola shade: the main hiding place, drifting with the sun.
    shade: [
      { x: 150 + shadeShift, y: 250 }, { x: 360 + shadeShift, y: 210 },
      { x: 430 + shadeShift, y: 330 }, { x: 210 + shadeShift, y: 382 },
    ],
    // Few, large props with breathing room — the clean board.
    props: [
      { kind: 'fountain', x: 288, y: 188, r: 50 },
      { kind: 'tree', x: 120, y: 130, r: 40 },
      { kind: 'tree', x: 520, y: 330, r: 42 },
      { kind: 'planter', x: 440, y: 110, r: 30 },
      { kind: 'column', x: 210, y: 330, r: 20 },
      { kind: 'column', x: 470, y: 240, r: 20 },
    ],
    wardens: [],
  };
  // Four wardens on wide, readable patrol loops.
  const loops = [
    [{ x: 180, y: 110 }, { x: 420, y: 110 }],
    [{ x: 560, y: 210 }, { x: 560, y: 360 }],
    [{ x: 140, y: 300 }, { x: 140, y: 170 }],
    [{ x: 330, y: 390 }, { x: 520, y: 390 }],
  ];
  for (let i = 0; i < 4; i++) {
    const nameIdx = (courtyard + i * 2 + sun) % WARDEN_NAMES.length;
    level.wardens.push({
      name: WARDEN_NAMES[nameIdx],
      tell: WARDEN_TELLS[nameIdx],
      loop: loops[i],
      phase: r(),
      speed: 0.028 + sun * 0.0022 + i * 0.0015, // loops per second
      cone: 136 + sun * 3,
      hue: ['#b5342a', '#7a3b8f', '#1f6f6b', '#a85b12'][i],
    });
  }
  return level;
}

export function wardenAt(w, t) {
  const [a, b] = w.loop;
  const u = (t * w.speed + w.phase) % 2;
  const k = u < 1 ? u : 2 - u;
  const dir = u < 1 ? 1 : -1;
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    angle: Math.atan2((b.y - a.y) * dir, (b.x - a.x) * dir),
  };
}

export function pointInPoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) &&
        p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function inShade(level, p) { return pointInPoly(p, level.shade); }

export function blockedByProp(level, p) {
  return level.props.some((pr) => Math.hypot(p.x - pr.x, p.y - pr.y) < pr.r * 0.72);
}

// How strongly warden w sees point p at time t: 0..1.
// Shade cuts sight to a whisper; props break the line entirely.
export function sight(level, w, t, p) {
  const pos = wardenAt(w, t);
  const dx = p.x - pos.x, dy = p.y - pos.y;
  const dist = Math.hypot(dx, dy);
  if (dist > w.cone) return 0;
  let da = Math.atan2(dy, dx) - pos.angle;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  if (Math.abs(da) > 0.62) return 0;
  for (const pr of level.props) {
    // segment vs circle: prop between warden and point hides it
    const vx = dx, vy = dy, wx = pr.x - pos.x, wy = pr.y - pos.y;
    const tt = Math.max(0, Math.min(1, (vx * wx + vy * wy) / (dist * dist || 1)));
    const cx = pos.x + vx * tt, cy = pos.y + vy * tt;
    if (Math.hypot(pr.x - cx, pr.y - cy) < pr.r * 0.8) return 0;
  }
  let s = 1 - dist / w.cone;
  if (inShade(level, p)) s *= 0.12;
  return s;
}

export function maxSight(level, t, p) {
  return Math.max(0, ...level.wardens.map((w) => sight(level, w, t, p)));
}

// Bot proof: BFS over (cell, time-bucket) from start to prize to exit,
// never entering a cell any warden sees strongly. Waiting is allowed,
// which is the whole game: shade + timing beats speed.
export function botSolve(level) {
  const cell = 34, cols = Math.floor(BOARD.w / cell), rows = Math.floor(BOARD.h / cell);
  const bucket = 1.6; // seconds per time step
  const horizon = 90;
  const centre = (cx, cy) => ({ x: cx * cell + cell / 2, y: cy * cell + cell / 2 });
  const near = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < cell * 1.15;
  function leg(from, to, t0) {
    const start = { cx: Math.floor(from.x / cell), cy: Math.floor(from.y / cell), t: t0 };
    const seen = new Set([`${start.cx},${start.cy},${Math.round(t0 / bucket)}`]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      const p = centre(cur.cx, cur.cy);
      if (near(p, to)) return cur.t;
      if (cur.t - t0 > horizon) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
        const nx = cur.cx + dx, ny = cur.cy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nt = cur.t + bucket;
        const key = `${nx},${ny},${Math.round(nt / bucket) % 64}`;
        if (seen.has(key)) continue;
        const np = centre(nx, ny);
        if (blockedByProp(level, np) && !near(np, to)) continue;
        if (maxSight(level, nt, np) > 0.42) continue; // unseen only
        seen.add(key);
        queue.push({ cx: nx, cy: ny, t: nt });
      }
    }
    return null;
  }
  const t1 = leg(level.start, level.prize, 0);
  if (t1 === null) return null;
  const t2 = leg(level.prize, level.exit, t1);
  return t2 === null ? null : { seconds: t2 };
}

export function verifyAll() {
  let solved = 0;
  for (let c = 0; c < COURTYARDS; c++) {
    for (let s = 0; s < SUNS; s++) {
      if (botSolve(makeLevel(c, s))) solved++;
    }
  }
  return { solved, levels: LEVELS, medals: MEDALS, cover: COVER_KINDS.length };
}
