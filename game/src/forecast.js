// NEXT MOVE forecast: three priced options, sampled honestly against
// the wardens' real cones over the next seconds. No fake numbers:
// risk = worst sight along the sampled path, cost = seconds + tolls.
import { maxSight, inShade } from './world.js';

function samplePath(level, t, points, speed) {
  let worst = 0, dist = 0, shadeTime = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(2, Math.round(seg / 14));
    for (let k = 0; k <= steps; k++) {
      const p = { x: a.x + ((b.x - a.x) * k) / steps, y: a.y + ((b.y - a.y) * k) / steps };
      const at = t + (dist + (seg * k) / steps) / speed;
      worst = Math.max(worst, maxSight(level, at, p));
      if (inShade(level, p)) shadeTime += seg / steps / speed;
    }
    dist += seg;
  }
  return { seconds: dist / speed, worst, shadeTime };
}

export function forecast(level, t, player, hasPrize) {
  const goal = hasPrize ? level.exit : level.prize;
  const shadeCentre = level.shade.reduce(
    (acc, p) => ({ x: acc.x + p.x / 4, y: acc.y + p.y / 4 }), { x: 0, y: 0 });
  const fountain = level.props[0];
  const routes = [
    { label: 'Cross the open court', via: [], speed: 118, toll: 0 },
    { label: 'Wait in pergola shade', via: [shadeCentre], speed: 92, toll: 0, wait: 2.6 },
    { label: 'Slip past the fountain', via: [{ x: fountain.x, y: fountain.y + 74 }], speed: 104, toll: 44 },
  ];
  return routes.map((r, i) => {
    const s = samplePath(level, t + (r.wait || 0), [player, ...r.via, goal], r.speed);
    const risk = Math.round(Math.min(96, s.worst * 118));
    return {
      n: i + 1,
      label: r.label,
      seconds: (s.seconds + (r.wait || 0)).toFixed(1),
      risk,
      toll: r.toll,
      shade: s.shadeTime.toFixed(1),
      verdict: risk < 25 ? 'SAFE' : risk < 55 ? 'RISKY' : 'SEEN',
    };
  });
}
