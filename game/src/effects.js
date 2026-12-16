// effects.js — the living layer drawn over both pictures every frame:
// found markers, hint pulses, wrong-click crosses, sparkle bursts, the
// keyboard crosshair and the twin magnifying lens.

const TAU = Math.PI * 2;

export function createEffects() {
  return {
    bursts: [],      // {x, y, born, hue}
    crosses: [],     // {x, y, born, panel}
    hint: null,      // {diff, born}
    markerBorn: {},  // diff id -> timestamp, for the pop-in animation
    crosshair: { x: 300, y: 225, active: false },
    lens: { on: false, x: 300, y: 225, panel: 'left' },
  };
}

export function burst(fx, x, y) {
  const parts = [];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * TAU + Math.random() * 0.25;
    const speed = 46 + Math.random() * 105;
    parts.push({ angle, speed, size: 2 + Math.random() * 3.4 });
  }
  fx.bursts.push({ x, y, born: performance.now(), parts });
}

function drawMarker(ctx, diff, now, bornAt) {
  const pop = bornAt ? Math.min(1, (now - bornAt) / 340) : 1;
  const ease = 1 + Math.sin(pop * Math.PI) * 0.35 * (1 - pop);
  const pulse = 1 + Math.sin(now / 420 + diff.x) * 0.045;
  const r = Math.max(24, diff.r * 0.78) * ease * pulse;
  ctx.save();
  ctx.translate(diff.x, diff.y);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 7;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 4; ctx.stroke();
  // little tick badge at the top of the ring
  ctx.shadowBlur = 4;
  ctx.beginPath(); ctx.arc(0, -r, 11, 0, TAU);
  ctx.fillStyle = '#2fa35c'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5, -r); ctx.lineTo(-1.4, -r + 4); ctx.lineTo(5.4, -r - 4.4);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawHint(ctx, hint, now) {
  const age = (now - hint.born) / 1000;
  if (age > 2.6) return false;
  const fade = age > 2.1 ? 1 - (age - 2.1) / 0.5 : 1;
  for (let i = 0; i < 3; i++) {
    const t = ((age * 0.85 + i / 3) % 1);
    const r = 14 + t * 58;
    ctx.beginPath(); ctx.arc(hint.diff.x, hint.diff.y, r, 0, TAU);
    ctx.strokeStyle = `rgba(255,207,63,${(1 - t) * 0.95 * fade})`;
    ctx.lineWidth = 4.5 - t * 2;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(hint.diff.x, hint.diff.y, 7, 0, TAU);
  ctx.fillStyle = `rgba(255,207,63,${fade})`;
  ctx.fill();
  return true;
}

function drawCross(ctx, cross, now) {
  const age = (now - cross.born) / 1000;
  if (age > 0.65) return false;
  const s = 15 * (1 + Math.sin(Math.min(1, age / 0.18) * Math.PI) * 0.25);
  ctx.save();
  ctx.translate(cross.x, cross.y);
  ctx.globalAlpha = 1 - age / 0.65;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s);
  ctx.stroke();
  ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s);
  ctx.stroke();
  ctx.restore();
  return true;
}

function drawBursts(ctx, fx, now) {
  fx.bursts = fx.bursts.filter((b) => now - b.born < 780);
  for (const b of fx.bursts) {
    const t = (now - b.born) / 1000;
    for (const part of b.parts) {
      const dist = part.speed * t;
      const x = b.x + Math.cos(part.angle) * dist;
      const y = b.y + Math.sin(part.angle) * dist + 130 * t * t;
      ctx.globalAlpha = Math.max(0, 1 - t / 0.78);
      ctx.fillStyle = ['#ffcf3f', '#7ed491', '#ff8fab', '#ffffff'][Math.floor(part.angle * 10) % 4];
      ctx.beginPath(); ctx.arc(x, y, part.size, 0, TAU); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawCrosshair(ctx, crosshair, now) {
  if (!crosshair.active) return;
  const { x, y } = crosshair;
  const r = 21 + Math.sin(now / 260) * 2.4;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  [[0, -r - 9, 0, -r + 5], [0, r - 5, 0, r + 9], [-r - 9, 0, -r + 5, 0], [r - 5, 0, r + 9, 0]]
    .forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x + x1, y + y1); ctx.lineTo(x + x2, y + y2); ctx.stroke();
    });
  ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fillStyle = '#ffcf3f'; ctx.fill();
  ctx.restore();
}

/** Twin lens: the same spot magnified on both pictures at once. */
function drawLens(ctx, sceneCanvas, lens) {
  if (!lens.on) return;
  const R = 74;
  const zoom = 2.1;
  const src = (R * 2) / zoom;
  const sx = Math.min(Math.max(lens.x - src / 2, 0), 600 - src);
  const sy = Math.min(Math.max(lens.y - src / 2, 0), 450 - src);
  const dx = lens.x + (sx - (lens.x - src / 2)) * zoom;
  const dy = lens.y + (sy - (lens.y - src / 2)) * zoom;
  ctx.save();
  ctx.beginPath(); ctx.arc(lens.x, lens.y, R, 0, TAU); ctx.clip();
  ctx.fillStyle = '#0c2422'; ctx.fillRect(lens.x - R, lens.y - R, R * 2, R * 2);
  ctx.drawImage(sceneCanvas, sx, sy, src, src, dx - R, dy - R, R * 2, R * 2);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(lens.x, lens.y, R, 0, TAU);
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(lens.x, lens.y, R - 4, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  // handle
  const hx = lens.x + R * 0.72, hy = lens.y + R * 0.72;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 30, hy + 30);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(lens.x, lens.y, 3.4, 0, TAU);
  ctx.fillStyle = '#ff4d4d'; ctx.fill();
  ctx.restore();
}

/**
 * Paint one panel's effect layer. `panel` is 'left' or 'right'; crosses only
 * appear where the wrong click landed, everything else mirrors on both.
 */
export function drawEffects(ctx, sceneCanvas, hunt, fx, panel, now) {
  ctx.clearRect(0, 0, 600, 450);
  drawLens(ctx, sceneCanvas, fx.lens);
  for (const diff of hunt.level.diffs) {
    if (hunt.found.has(diff.id)) drawMarker(ctx, diff, now, fx.markerBorn[diff.id]);
  }
  if (fx.hint && !drawHint(ctx, fx.hint, now)) fx.hint = null;
  fx.crosses = fx.crosses.filter((cross) => cross.panel !== panel || drawCross(ctx, cross, now));
  drawBursts(ctx, fx, now);
  drawCrosshair(ctx, fx.crosshair, now);
}

/** Confetti rain for the win overlay, drawn on the right panel. */
export function celebrationBurst(fx) {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => burst(fx, 90 + Math.random() * 420, 70 + Math.random() * 200), i * 150);
  }
}
