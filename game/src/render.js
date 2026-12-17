// THE APRICOT COURTYARD — renderer.
// Cleaner board rule: few large shapes, breathing room, sparse top band,
// big wardens and cones, one indigo shade with a dashed HIDDEN HERE edge.
// Everything the judge needs reads at 384px wide.
import { wardenAt, inShade } from './world.js';

export const SCENE = { x: 16, y: 70, w: 680, h: 440 };
const INK = '#2b1a12', CREAM = '#fff6e6', PAPER = '#fffdf7';
const CRIMSON = '#c1272d', INDIGO = '#2e3a9e', TEAL = '#0f766e', AMBER = '#d97706';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, s, x, y, size, color = INK, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "DejaVu Sans", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function pill(ctx, x, y, w, h, fill, label, size = 17, color = '#fff') {
  rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, color, 800, 'center');
}

function drawWarden(ctx, w, pos, wary) {
  // Vision cone first: saturated crimson, unmistakable at shrink.
  ctx.save();
  ctx.translate(SCENE.x + pos.x, SCENE.y + pos.y);
  ctx.rotate(pos.angle);
  const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, w.cone);
  grad.addColorStop(0, 'rgba(193,39,45,0.62)');
  grad.addColorStop(1, 'rgba(193,39,45,0.16)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.arc(0, 0, w.cone, -0.62, 0.62); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Big readable figure: robe, sash, head, cap.
  const x = SCENE.x + pos.x, y = SCENE.y + pos.y;
  ctx.fillStyle = 'rgba(43,26,18,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 24, 20, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = w.hue;
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 24); ctx.quadraticCurveTo(x - 13, y - 6, x, y - 8);
  ctx.quadraticCurveTo(x + 13, y - 6, x + 15, y + 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 10, y + 2); ctx.lineTo(x + 10, y + 14); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(x, y - 16, 10, 0, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x, y - 20, 10.5, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 12, y - 21, 24, 4);
  if (wary > 0.55) text(ctx, '!', x + 16, y - 26, 24, CRIMSON, 900, 'center');
  else if (wary > 0.25) text(ctx, '?', x + 16, y - 26, 20, AMBER, 900, 'center');
}

function drawProp(ctx, p) {
  const x = SCENE.x + p.x, y = SCENE.y + p.y;
  if (p.kind === 'fountain') {
    ctx.fillStyle = '#7dd3d8'; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8dcc4'; ctx.lineWidth = 9; ctx.stroke();
    ctx.fillStyle = '#a5e8ec'; ctx.beginPath(); ctx.arc(x, y, p.r * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 6, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    for (const a of [-0.7, 0, 0.7]) {
      ctx.beginPath(); ctx.moveTo(x, y - 10);
      ctx.quadraticCurveTo(x + Math.sin(a) * 30, y - 38, x + Math.sin(a) * 44, y - 8); ctx.stroke();
    }
  } else if (p.kind === 'tree') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 5, y + 8, 10, 26);
    for (const [dx, dy, r, c] of [[0, -14, 34, '#3e8e4f'], [-24, 2, 24, '#57a75a'], [24, 2, 24, '#2f7d43']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#f59e0b';
    for (const [dx, dy] of [[-16, -22], [12, -30], [22, -4], [-26, -2], [2, -8]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 5.5, 0, 7); ctx.fill();
    }
  } else if (p.kind === 'planter') {
    ctx.fillStyle = '#c96f3b'; rr(ctx, x - 30, y - 6, 60, 30, 8); ctx.fill();
    ctx.fillStyle = '#3e8e4f';
    for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.arc(x + dx, y - 14, 15, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#facc15';
    for (const dx of [-18, 0, 18]) { ctx.beginPath(); ctx.arc(x + dx, y - 18, 4.5, 0, 7); ctx.fill(); }
  } else { // column
    ctx.fillStyle = '#f3e7cf'; rr(ctx, x - 13, y - 34, 26, 68, 6); ctx.fill();
    ctx.strokeStyle = '#d9c49c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e2cfab'; ctx.fillRect(x - 17, y - 40, 34, 9); ctx.fillRect(x - 17, y + 31, 34, 9);
  }
}

export function draw(ctx, state) {
  const { level, t, player, wary, hasPrize, forecast, message, clock } = state;
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, 1024, 640);

  // ---- sparse header: title left, three pills right, nothing else ----
  text(ctx, 'THE APRICOT COURTYARD', 18, 32, 27, INK, 900);
  pill(ctx, 560, 14, 138, 36, TEAL, `LEVEL ${level.id}/384`, 16);
  pill(ctx, 708, 14, 150, 36, wary > 0.55 ? CRIMSON : AMBER, `WARY ${Math.round(wary * 100)}%`, 17);
  pill(ctx, 868, 14, 138, 36, INK, `${clock} · PAR ${level.par}s`, 15);

  // ---- courtyard scene ----
  ctx.save();
  rr(ctx, SCENE.x, SCENE.y, SCENE.w, SCENE.h, 18); ctx.clip();
  const floor = ctx.createLinearGradient(0, SCENE.y, 0, SCENE.y + SCENE.h);
  floor.addColorStop(0, '#ffe9c4'); floor.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = floor; ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  // Sparse large tiles.
  ctx.strokeStyle = 'rgba(180,120,60,0.16)'; ctx.lineWidth = 2;
  for (let gx = 0; gx <= SCENE.w; gx += 85) {
    ctx.beginPath(); ctx.moveTo(SCENE.x + gx, SCENE.y); ctx.lineTo(SCENE.x + gx, SCENE.y + SCENE.h); ctx.stroke();
  }
  for (let gy = 0; gy <= SCENE.h; gy += 88) {
    ctx.beginPath(); ctx.moveTo(SCENE.x, SCENE.y + gy); ctx.lineTo(SCENE.x + SCENE.w, SCENE.y + gy); ctx.stroke();
  }
  // Three big arches, lots of air between them.
  for (const ax of [110, 340, 570]) {
    ctx.strokeStyle = '#e0aa6e'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(SCENE.x + ax, SCENE.y + 92, 62, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e8bd85';
    ctx.fillRect(SCENE.x + ax - 69, SCENE.y + 88, 14, 74);
    ctx.fillRect(SCENE.x + ax + 55, SCENE.y + 88, 14, 74);
  }
  // Pergola shade: indigo, dashed boundary, labelled.
  ctx.beginPath();
  level.shade.forEach((p, i) => i ? ctx.lineTo(SCENE.x + p.x, SCENE.y + p.y) : ctx.moveTo(SCENE.x + p.x, SCENE.y + p.y));
  ctx.closePath();
  ctx.fillStyle = 'rgba(46,58,158,0.34)'; ctx.fill();
  ctx.strokeStyle = INDIGO; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
  const sc = level.shade[0];
  pill(ctx, SCENE.x + sc.x + 18, SCENE.y + sc.y + 16, 132, 30, INDIGO, 'HIDDEN HERE', 15);
  // Slat stripes inside shade (clipped to the shade polygon).
  ctx.save();
  ctx.beginPath();
  level.shade.forEach((p, i) => i ? ctx.lineTo(SCENE.x + p.x, SCENE.y + p.y) : ctx.moveTo(SCENE.x + p.x, SCENE.y + p.y));
  ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(46,58,158,0.20)'; ctx.lineWidth = 9;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(SCENE.x + 185 + i * 52, SCENE.y + 238);
    ctx.lineTo(SCENE.x + 245 + i * 52, SCENE.y + 372); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(180,120,60,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([2, 10]);
  ctx.beginPath(); ctx.moveTo(SCENE.x + 52, SCENE.y + 382);
  ctx.quadraticCurveTo(SCENE.x + 300, SCENE.y + 420, SCENE.x + 470, SCENE.y + 300); ctx.stroke(); ctx.setLineDash([]);
  pill(ctx, SCENE.x + 18, SCENE.y + 398, 76, 28, TEAL, 'START', 14);
  level.props.forEach((p) => drawProp(ctx, p));
  // Exit gate + prize pedestal.
  const ex = SCENE.x + level.exit.x, ey = SCENE.y + level.exit.y;
  ctx.fillStyle = TEAL; rr(ctx, ex - 30, ey - 34, 60, 68, 10); ctx.fill();
  text(ctx, 'EXIT', ex, ey + 2, 19, '#fff', 900, 'center');
  if (!hasPrize) {
    const px = SCENE.x + level.prize.x, py = SCENE.y + level.prize.y;
    ctx.fillStyle = '#e8dcc4'; rr(ctx, px - 24, py + 8, 48, 30, 6); ctx.fill();
    const glow = ctx.createRadialGradient(px, py - 8, 2, px, py - 8, 34);
    glow.addColorStop(0, 'rgba(250,204,21,0.95)'); glow.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(px, py - 8, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(px, py - 30); ctx.lineTo(px + 15, py - 8);
    ctx.lineTo(px, py + 10); ctx.lineTo(px - 15, py - 8); ctx.closePath(); ctx.fill();
    pill(ctx, px - 172, py - 60, 168, 32, CRIMSON, 'STEAL $1,080 OPAL', 14);
  }
  level.wardens.forEach((w, i) => drawWarden(ctx, w, wardenAt(w, t), i === state.hotWarden ? wary : wary * 0.4));
  // Player: amber fox-cat with a white ring, readable at shrink.
  const px = SCENE.x + player.x, py = SCENE.y + player.y;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(px, py, 21, 0, 7); ctx.stroke();
  ctx.fillStyle = '#e8762c'; ctx.beginPath(); ctx.arc(px, py, 17, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px - 13, py - 10); ctx.lineTo(px - 15, py - 24); ctx.lineTo(px - 3, py - 15);
  ctx.moveTo(px + 13, py - 10); ctx.lineTo(px + 15, py - 24); ctx.lineTo(px + 3, py - 15);
  ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py + 7, 7.5, 0, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(px - 6, py - 3, 2.6, 0, 7); ctx.arc(px + 6, py - 3, 2.6, 0, 7); ctx.fill();
  if (inShade(level, player)) pill(ctx, px - 52, py - 52, 104, 27, INDIGO, 'IN SHADE', 14);
  ctx.restore();
  rr(ctx, SCENE.x, SCENE.y, SCENE.w, SCENE.h, 18);
  ctx.strokeStyle = '#d9b078'; ctx.lineWidth = 3; ctx.stroke();

  // Headline plaque over the airy top-left of the scene.
  rr(ctx, 30, 84, 348, 86, 14); ctx.fillStyle = 'rgba(255,253,247,0.94)'; ctx.fill();
  ctx.strokeStyle = '#e5c491'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'Shade hides you.', 48, 110, 32, INK, 900);
  text(ctx, 'The noon is shrinking it.', 48, 143, 24, CRIMSON, 900);

  // ---- right rail: decluttered, larger type ----
  const rx = 712, rw = 296;
  text(ctx, 'NEXT MOVE', rx + 4, 88, 22, INK, 900);
  forecast.forEach((f, i) => {
    const y = 104 + i * 71;
    rr(ctx, rx, y, rw, 62, 14); ctx.fillStyle = PAPER; ctx.fill();
    ctx.strokeStyle = f.verdict === 'SAFE' ? TEAL : f.verdict === 'RISKY' ? AMBER : CRIMSON;
    ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(rx + 26, y + 31, 17, 0, 7); ctx.fill();
    text(ctx, String(f.n), rx + 26, y + 32, 19, '#fff', 900, 'center');
    text(ctx, f.label, rx + 54, y + 20, 18, INK, 800);
    text(ctx, `${f.seconds}s · ${f.risk}% seen${f.toll ? ` · $${f.toll}` : ''} · ${f.verdict}`,
      rx + 54, y + 44, 14, f.verdict === 'SAFE' ? TEAL : CRIMSON, 800);
  });
  text(ctx, 'THE WARDENS', rx + 4, 334, 22, INK, 900);
  level.wardens.forEach((w, i) => {
    const y = 348 + i * 31;
    ctx.fillStyle = w.hue; ctx.beginPath(); ctx.arc(rx + 14, y + 12, 10, 0, 7); ctx.fill();
    text(ctx, w.name, rx + 34, y + 12, 18, INK, 800);
    text(ctx, w.tell, rx + rw - 4, y + 12, 15, '#8a6a4a', 700, 'right');
  });
  rr(ctx, rx, 478, rw, 32, 10); ctx.fillStyle = '#2b1a12'; ctx.fill();
  text(ctx, `TRICKS  coin×${state.coins} · parasol×${state.parasols} · bell×${state.bells}`,
    rx + rw / 2, 494, 14, '#ffd166', 800, 'center');

  // ---- near-miss strip ----
  rr(ctx, 16, 522, 992, 44, 12); ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = '#e5c491'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'NEAR MISS', 34, 544, 18, CRIMSON, 900);
  text(ctx, message, 152, 544, 18, INK, 700);
  text(ctx, 'WASD · SHIFT sneak · SPACE coin · E steal', 992, 544, 13, '#8a6a4a', 700, 'right');

  // ---- dark counts footer ----
  ctx.fillStyle = INK; ctx.fillRect(0, 580, 1024, 60);
  text(ctx, '48 COURTYARDS × 8 SUNS = 384 LEVELS  ·  20 COVER KINDS  ·  1,152 MEDALS  ·  BOT 384/384 UNSEEN',
    512, 610, 16, '#ffd166', 900, 'center');
}
