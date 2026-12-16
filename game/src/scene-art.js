// scene-art.js — every picture in Moonmoss Atelier is drawn here, by hand, in
// vector shapes on a 600x450 canvas. Each painter receives the set of active
// difference ids: the left panel passes an empty set, the right panel passes
// the level's ids, and the painter quietly alters exactly those details.
// Nothing is loaded from anywhere; there are no image files at all.

export const SCENE_W = 600;
export const SCENE_H = 450;

/** Deterministic little random generator so both panels scatter identically. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A friendly pen: shapes, gradients and glows with short names. */
export function makePen(ctx) {
  const pen = {
    ctx,
    sky(top, mid, bottom) {
      const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
      g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bottom);
      ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    },
    rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); },
    rr(x, y, w, h, r, fill) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
    },
    circ(x, y, r, fill) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    },
    ring(x, y, r, stroke, width = 3) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
    },
    ell(x, y, rx, ry, fill, rot = 0) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    },
    poly(points, fill) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    },
    line(x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
    },
    curve(points, stroke, width = 3) {
      ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const mx = (points[i][0] + points[i + 1][0]) / 2;
        const my = (points[i][1] + points[i + 1][1]) / 2;
        ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
      }
      ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
      ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
    },
    text(str, x, y, size, fill, align = 'center', weight = 800) {
      ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
      ctx.font = `${weight} ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
      ctx.fillText(str, x, y);
    },
    glow(x, y, r, color) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    stars(seed, count, maxY, color = 'rgba(255,246,216,0.9)') {
      const rnd = seeded(seed);
      for (let i = 0; i < count; i++) {
        const x = rnd() * SCENE_W, y = rnd() * maxY, r = 0.8 + rnd() * 1.7;
        pen.circ(x, y, r, color);
        if (rnd() > 0.86) {
          pen.line(x - r * 3, y, x + r * 3, y, 'rgba(255,246,216,0.35)', 1);
          pen.line(x, y - r * 3, x, y + r * 3, 'rgba(255,246,216,0.35)', 1);
        }
      }
    },
    moon(x, y, r, fill = '#ffe9b0') {
      pen.glow(x, y, r * 3.1, 'rgba(255,220,140,0.35)');
      pen.circ(x, y, r, fill);
      pen.circ(x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(214,178,106,0.55)');
      pen.circ(x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(214,178,106,0.5)');
      pen.circ(x + r * 0.45, y - r * 0.45, r * 0.09, 'rgba(214,178,106,0.45)');
    },
    cloud(x, y, s, fill) {
      pen.ell(x, y, 46 * s, 17 * s, fill);
      pen.ell(x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
      pen.ell(x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
      pen.ell(x + 2 * s, y - 11 * s, 28 * s, 15 * s, fill);
    },
    hills(color, baseY, amp, seed) {
      const rnd = seeded(seed);
      ctx.beginPath(); ctx.moveTo(0, SCENE_H); ctx.lineTo(0, baseY);
      for (let x = 0; x <= SCENE_W; x += 60) {
        ctx.quadraticCurveTo(x + 30, baseY - amp * (0.4 + rnd()), x + 60, baseY + (rnd() - 0.5) * 14);
      }
      ctx.lineTo(SCENE_W, SCENE_H); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    },
    pine(x, y, s, dark = '#14532d', light = '#1e7a46') {
      pen.rect(x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#5b3a24');
      pen.poly([[x, y - 96 * s], [x - 30 * s, y - 34 * s], [x + 30 * s, y - 34 * s]], dark);
      pen.poly([[x, y - 78 * s], [x - 24 * s, y - 22 * s], [x + 24 * s, y - 22 * s]], light);
      pen.poly([[x, y - 58 * s], [x - 17 * s, y - 12 * s], [x + 17 * s, y - 12 * s]], dark);
    },
    roundTree(x, y, s, greens = ['#1e7a46', '#2fa35c', '#57c47e']) {
      pen.curve([[x, y], [x - 4 * s, y - 34 * s], [x + 2 * s, y - 62 * s]], '#5b3a24', 9 * s);
      pen.line(x, y - 40 * s, x - 26 * s, y - 66 * s, '#5b3a24', 6 * s);
      pen.line(x, y - 46 * s, x + 28 * s, y - 72 * s, '#5b3a24', 6 * s);
      const blobs = [[0, -92, 40], [-36, -72, 29], [36, -74, 30], [-14, -112, 27], [18, -110, 26], [0, -66, 30]];
      blobs.forEach(([dx, dy, r], i) => pen.circ(x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
    },
    bush(x, y, s, fill = '#2fa35c') {
      pen.ell(x, y, 34 * s, 18 * s, fill);
      pen.ell(x - 22 * s, y + 4 * s, 22 * s, 13 * s, fill);
      pen.ell(x + 23 * s, y + 4 * s, 23 * s, 14 * s, fill);
    },
    flower(x, y, s, petal, center = '#ffd166') {
      pen.line(x, y, x, y - 13 * s, '#2fa35c', 2.4 * s);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        pen.circ(x + Math.cos(a) * 6 * s, y - 16 * s + Math.sin(a) * 6 * s, 5 * s, petal);
      }
      pen.circ(x, y - 16 * s, 3.6 * s, center);
    },
    lantern(x, y, s, body = '#ffb703', trim = '#9d4edd') {
      pen.glow(x, y, 34 * s, 'rgba(255,190,80,0.4)');
      pen.line(x, y - 26 * s, x, y - 15 * s, '#3a2c1c', 2.4 * s);
      pen.ell(x, y, 15 * s, 17 * s, body);
      pen.ell(x, y, 8 * s, 16 * s, 'rgba(255,255,255,0.35)');
      pen.rect(x - 8 * s, y - 19 * s, 16 * s, 5 * s, trim);
      pen.rect(x - 8 * s, y + 14 * s, 16 * s, 5 * s, trim);
      pen.line(x, y + 19 * s, x, y + 30 * s, trim, 2.4 * s);
      pen.circ(x, y + 33 * s, 3.4 * s, trim);
    },
    window(x, y, w, h, lit = '#ffd166', frame = '#4a2c1a') {
      pen.rr(x - 3, y - 3, w + 6, h + 6, 5, frame);
      pen.rr(x, y, w, h, 3, lit);
      pen.line(x + w / 2, y, x + w / 2, y + h, frame, 3);
      pen.line(x, y + h / 2, x + w, y + h / 2, frame, 3);
      pen.poly([[x + 3, y + h - 3], [x + w * 0.42, y + 3], [x + w * 0.62, y + 3], [x + w * 0.24, y + h - 3]], 'rgba(255,255,255,0.28)');
    },
    jar(x, y, s, body, lid = '#8a5a2b') {
      pen.ell(x, y, 17 * s, 20 * s, body);
      pen.rr(x - 9 * s, y - 27 * s, 18 * s, 9 * s, 3 * s, body);
      pen.rr(x - 11 * s, y - 31 * s, 22 * s, 6 * s, 3 * s, lid);
      pen.ell(x - 6 * s, y - 4 * s, 4 * s, 11 * s, 'rgba(255,255,255,0.35)', 0.2);
      pen.poly([[x - 13 * s, y + 6 * s], [x + 13 * s, y + 6 * s], [x + 10 * s, y + 13 * s], [x - 10 * s, y + 13 * s]], 'rgba(0,0,0,0.18)');
    },
    cat(x, y, s, fur = '#2b2d42', eye = '#ffd166', flip = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
      pen.curve([[16, 2], [34, -4], [36, -26]], fur, 7);
      pen.ell(0, 0, 22, 15, fur);
      pen.circ(-16, -14, 13, fur);
      pen.poly([[-27, -22], [-24, -34], [-16, -25]], fur);
      pen.poly([[-12, -26], [-6, -36], [-2, -24]], fur);
      pen.circ(-20, -15, 2.6, eye); pen.circ(-11, -15, 2.6, eye);
      pen.line(-24, 12, -24, 17, fur, 5); pen.line(14, 12, 14, 17, fur, 5);
      ctx.restore();
    },
    bird(x, y, s, body = '#4cc9f0', wing = '#4361ee', flip = 1) {
      ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
      pen.ell(0, 0, 17, 12, body);
      pen.circ(13, -8, 9, body);
      pen.poly([[20, -9], [31, -6], [20, -3]], '#ffb703');
      pen.circ(15, -10, 2.4, '#14213d');
      pen.ell(-2, -2, 11, 7, wing, -0.5);
      pen.poly([[-15, -2], [-30, -9], [-27, 3], [-15, 4]], wing);
      pen.line(2, 11, 2, 18, '#8a5a2b', 2.4); pen.line(9, 11, 9, 18, '#8a5a2b', 2.4);
      ctx.restore();
    },
    mushroom(x, y, s, cap = '#ef476f') {
      pen.rr(x - 6 * s, y - 20 * s, 12 * s, 21 * s, 5 * s, '#f7ead9');
      pen.ell(x, y - 20 * s, 21 * s, 14 * s, cap);
      pen.circ(x - 9 * s, y - 25 * s, 3.6 * s, '#fff3e2');
      pen.circ(x + 6 * s, y - 29 * s, 2.8 * s, '#fff3e2');
      pen.circ(x + 13 * s, y - 20 * s, 2.4 * s, '#fff3e2');
    },
    stone(x, y, s, fill = '#8d99ae') {
      pen.ell(x, y, 20 * s, 12 * s, fill);
      pen.ell(x - 6 * s, y - 4 * s, 11 * s, 6 * s, 'rgba(255,255,255,0.3)');
    },
    bookRow(x, y, widths, colors, h = 44) {
      let cx = x;
      widths.forEach((w, i) => {
        pen.rr(cx, y - h, w, h, 2, colors[i % colors.length]);
        pen.rect(cx + 2, y - h + 7, w - 4, 3, 'rgba(255,255,255,0.55)');
        cx += w + 3;
      });
      return cx;
    },
    bunting(x1, y1, x2, y2, sag, colors, count = 9, flagH = 20) {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag]);
      }
      pen.curve(pts, 'rgba(30,20,10,0.75)', 2.2);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const fx = x1 + (x2 - x1) * t;
        const fy = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
        pen.poly([[fx - 11, fy], [fx + 11, fy], [fx, fy + flagH]], colors[i % colors.length]);
      }
    },
    grassTufts(seed, count, yMin, yMax, color = 'rgba(87,196,126,0.8)') {
      const rnd = seeded(seed);
      for (let i = 0; i < count; i++) {
        const x = rnd() * SCENE_W, y = yMin + rnd() * (yMax - yMin), s = 0.7 + rnd() * 0.8;
        pen.line(x, y, x - 4 * s, y - 11 * s, color, 2);
        pen.line(x, y, x + 1 * s, y - 14 * s, color, 2);
        pen.line(x, y, x + 5 * s, y - 10 * s, color, 2);
      }
    },
    vignette() {
      const g = ctx.createRadialGradient(300, 215, 240, 300, 225, 470);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,10,24,0.28)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    },
  };
  return pen;
}

/* ------------------------------------------------------------------ */
/* Level 1 — Moonmoss Cottage Garden                                   */
/* ------------------------------------------------------------------ */
export function paintCottageGarden(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#241b4d', '#14555a', '#1d7a5f');
  p.stars(11, 90, 210);
  p.moon(84, 72, 34);
  p.cloud(430, 66, 0.9, 'rgba(88,72,160,0.55)');
  p.cloud(250, 44, 0.65, 'rgba(88,72,160,0.45)');
  p.hills('#173f4a', 268, 46, 21);
  p.pine(36, 300, 1.15, '#0f3d33', '#17614c');
  p.pine(566, 292, 1.0, '#0f3d33', '#17614c');
  p.pine(520, 306, 0.72, '#0f3d33', '#17614c');
  // meadow
  p.rect(0, 330, 600, 120, '#1e7a46');
  p.ell(300, 336, 340, 42, '#2fa35c');
  p.ell(90, 430, 190, 40, '#17614c');
  p.ell(530, 436, 180, 42, '#17614c');
  // winding stone path to the door
  const pathStones = [[300, 448, 1.5], [292, 420, 1.25], [306, 396, 1.05], [296, 374, 0.9], [302, 356, 0.75]];
  pathStones.forEach(([x, y, s]) => p.stone(x, y, s, '#cbb9a0'));
  // cottage walls + timber
  p.rr(208, 226, 188, 128, 8, '#f2d8a7');
  p.rect(208, 226, 188, 14, '#e3bd7f');
  [228, 300, 372].forEach((x) => p.rect(x, 226, 9, 128, '#8a5a2b'));
  p.rect(208, 292, 188, 8, '#8a5a2b');
  // mossy roof
  p.poly([[188, 232], [302, 138], [416, 232]], '#7a3b2e');
  p.poly([[188, 232], [302, 138], [416, 232], [398, 232], [302, 156], [206, 232]], '#96503a');
  const mossSpots = [[248, 196, 26], [330, 182, 30], [292, 162, 20], [368, 210, 22], [222, 218, 18]];
  mossSpots.forEach(([x, y, r]) => p.ell(x, y, r, r * 0.42, '#3fae6a'));
  mossSpots.forEach(([x, y, r]) => p.ell(x - 6, y - 4, r * 0.55, r * 0.26, '#57c47e'));
  // chimney + smoke curls
  p.rr(352, 132, 30, 52, 4, '#9c6644');
  p.rect(348, 126, 38, 10, '#7a4a2b');
  p.cloud(374, 104, 0.42, 'rgba(238,240,255,0.75)');
  p.cloud(398, 78, 0.55, 'rgba(238,240,255,0.55)');
  p.cloud(430, 52, 0.7, 'rgba(238,240,255,0.38)');
  // round attic window + two lit windows (one goes dark in the twin)
  p.ring(302, 196, 17, '#4a2c1a', 6);
  p.circ(302, 196, 14, '#ffd166');
  p.line(302, 182, 302, 210, '#4a2c1a', 3);
  p.line(288, 196, 316, 196, '#4a2c1a', 3);
  p.window(232, 252, 38, 44, has('dark-window') ? '#274156' : '#ffd166');
  p.window(334, 252, 38, 44, '#ffd166');
  // arched door with wreath
  p.rr(282, 282, 42, 72, 20, '#6d3b8a');
  p.rr(288, 288, 30, 66, 15, '#7f4aa3');
  p.ring(303, 308, 11, '#2fa35c', 5);
  p.circ(296, 300, 3.4, '#ef476f'); p.circ(311, 303, 3.4, '#ffd166'); p.circ(303, 317, 3.4, '#ef476f');
  p.circ(317, 322, 3.6, '#ffd166');
  // big round tree right, lanterns in its branches
  p.roundTree(492, 352, 1.12);
  p.lantern(446, 268, 0.9, '#ffb703', '#9d4edd');
  p.lantern(540, 252, 0.8, '#ff8fab', '#4361ee');
  p.lantern(505, 150, 1.0, has('lantern-hue') ? '#2ec4b6' : '#ffb703', '#9d4edd');
  // fence left + right
  const fence = (x0, x1) => {
    p.line(x0, 338, x1, 338, '#8a5a2b', 5);
    p.line(x0, 356, x1, 356, '#8a5a2b', 5);
    for (let x = x0 + 4; x < x1; x += 26) {
      p.rr(x, 322, 9, 48, 3, '#a9713d');
      p.poly([[x, 322], [x + 4.5, 313], [x + 9, 322]], '#a9713d');
    }
  };
  fence(8, 196); fence(408, 592);
  // signpost with the cottage number
  p.rect(348, 318, 8, 52, '#6b4423');
  p.rr(322, 300, 62, 34, 7, '#8a5a2b');
  p.rr(327, 305, 52, 24, 5, '#a9713d');
  p.text(has('sign-number') ? 'No. 9' : 'No. 7', 353, 318, 17, '#fff3d6');
  // garden beds: flower rows (one hero flower changes colour)
  const bed = (x0, seed, colors) => {
    const rnd = seeded(seed);
    p.ell(x0 + 62, 392, 78, 20, '#5b3a24');
    for (let i = 0; i < 11; i++) {
      p.flower(x0 + 6 + rnd() * 116, 388 + rnd() * 14, 0.85 + rnd() * 0.5, colors[i % colors.length]);
    }
  };
  bed(18, 31, ['#ef476f', '#ffd166', '#c77dff']);
  bed(424, 47, ['#ff8fab', '#ffd166', '#4cc9f0']);
  p.flower(70, 342, 1.7, has('hero-flower') ? '#ffd166' : '#ef476f', has('hero-flower') ? '#ef476f' : '#ffd166');
  p.flower(112, 350, 1.25, '#c77dff');
  p.flower(34, 352, 1.15, '#4cc9f0');
  // mushroom ring bottom-right (a third mushroom appears in the twin)
  p.mushroom(452, 408, 1.15, '#ef476f');
  p.mushroom(492, 420, 0.85, '#9d4edd');
  if (has('extra-mushroom')) p.mushroom(526, 402, 1.0, '#ff9f1c');
  p.mushroom(168, 424, 0.8, '#ff9f1c');
  // cat on a stone, bottom-left (it turns around in the twin)
  p.stone(118, 412, 1.7, '#7d8aa0');
  p.cat(118, 392, 1.05, '#2b2d42', '#ffd166', has('cat-turn') ? -1 : 1);
  // fireflies + grass
  const rnd = seeded(99);
  for (let i = 0; i < 16; i++) {
    const x = 20 + rnd() * 560, y = 250 + rnd() * 150;
    p.glow(x, y, 9, 'rgba(255,230,140,0.55)');
    p.circ(x, y, 2, '#ffe98a');
  }
  p.grassTufts(61, 46, 356, 446);
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 2 — Desert Night Market                                       */
/* ------------------------------------------------------------------ */
export function paintDesertMarket(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#1b1b4b', '#5b2a6e', '#c65d3b');
  p.stars(23, 110, 190);
  p.moon(508, 78, 40, '#ffe3a3');
  p.cloud(150, 60, 0.8, 'rgba(70,50,130,0.5)');
  // distant dunes + palm silhouettes
  p.hills('#8a4a3a', 252, 54, 33);
  p.hills('#a85f3d', 300, 36, 44);
  const palm = (x, y, s) => {
    p.curve([[x, y], [x + 8 * s, y - 52 * s], [x + 20 * s, y - 92 * s]], '#4a2c1a', 8 * s);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      p.curve(
        [[x + 20 * s, y - 92 * s],
         [x + 20 * s + Math.cos(a) * 40 * s, y - 92 * s - Math.sin(a) * 26 * s],
         [x + 20 * s + Math.cos(a) * 62 * s, y - 92 * s - Math.sin(a) * 8 * s + 18 * s]],
        '#17614c', 5 * s,
      );
    }
    p.circ(x + 14 * s, y - 86 * s, 6 * s, '#8a5a2b');
    p.circ(x + 27 * s, y - 84 * s, 6 * s, '#8a5a2b');
  };
  palm(38, 318, 1.0);
  palm(548, 322, 0.85);
  // sandy ground with a market carpet strip
  p.rect(0, 336, 600, 114, '#d99a55');
  p.ell(300, 344, 340, 34, '#e8b06a');
  // string of lamps across the top (one lamp is missing in the twin)
  const lampXs = [70, 150, 230, 310, 390, 470, 540];
  p.curve([[16, 96], [180, 138], [330, 128], [470, 112], [588, 92]], 'rgba(30,18,8,0.8)', 2.4);
  lampXs.forEach((x, i) => {
    if (has('missing-lamp') && i === 3) return;
    const y = 118 + Math.sin((x / 600) * Math.PI) * 22;
    p.lantern(x, y, 0.72, ['#ffb703', '#ff8fab', '#2ec4b6'][i % 3], '#5b2a6e');
  });
  // three market stalls
  const stall = (x, awningA, awningB, sign) => {
    p.rect(x, 252, 8, 96, '#6b4423');
    p.rect(x + 122, 252, 8, 96, '#6b4423');
    p.rr(x - 6, 300, 142, 48, 5, '#8a5a2b');
    p.rr(x - 6, 300, 142, 12, 5, '#a9713d');
    for (let i = 0; i < 6; i++) {
      p.poly(
        [[x - 14 + i * 26, 252], [x + 12 + i * 26, 252], [x + 4 + i * 26, 216], [x - 6 + i * 26, 216]],
        i % 2 ? awningA : awningB,
      );
    }
    p.rr(x + 28, 258, 74, 26, 6, '#3a2410');
    p.text(sign, x + 65, 272, 16, '#ffd166');
  };
  stall(56, '#ef476f', '#fff3d6', 'SPICE');
  stall(236, '#2ec4b6', '#fff3d6', 'TEA');
  stall(416, '#9d4edd', '#ffd166', 'SILK');
  // goods: spice pyramids, tea pots, silk bolts
  const spice = (x, y, c) => { p.poly([[x - 18, y], [x, y - 26], [x + 18, y]], c); p.ell(x, y, 20, 5, '#6b4423'); };
  spice(92, 302, '#e63946'); spice(132, 302, '#ffb703'); spice(168, 302, '#2a9d8f');
  p.jar(282, 292, 0.72, '#4361ee');
  p.ell(322, 292, 17, 13, '#c77dff');
  p.poly([[336, 286], [352, 280], [338, 296]], '#c77dff');
  p.ring(308, 284, 8, '#8a5a2b', 3.4);
  p.jar(352, 294, 0.6, '#ef476f');
  [446, 478, 510].forEach((x, i) => {
    p.rr(x, 262, 15, 40, 6, ['#ef476f', '#2ec4b6', '#ffb703'][i]);
    p.rr(x, 262, 15, 9, 4, 'rgba(255,255,255,0.4)');
  });
  // price tag on the spice stall (12 becomes 21)
  p.rr(150, 316, 44, 26, 5, '#fff3d6');
  p.text(has('price-tag') ? '21' : '12', 172, 330, 17, '#9d2c2c');
  // bird on the spice awning (it faces the other way in the twin)
  p.bird(92, 196, 0.95, '#ffd166', '#ef476f', has('bird-turn') ? -1 : 1);
  // camel resting left-of-centre, striped saddle blanket changes colour
  const camel = (x, y) => {
    p.ell(x, y, 52, 27, '#b07a45');
    p.ell(x - 16, y - 26, 20, 17, '#b07a45');
    p.ell(x + 18, y - 24, 18, 15, '#b07a45');
    // neck curves up then back over the body, so the head rests clear of
    // the tea-stall counter to the right (counter starts at x = 230)
    p.curve([[x + 44, y - 12], [x + 42, y - 44], [x + 24, y - 68]], '#b07a45', 15);
    p.ell(x + 14, y - 76, 15, 10, '#b07a45', -0.25);
    p.circ(x + 8, y - 80, 3, '#2b1a0c');
    p.poly([[x + 22, y - 84], [x + 26, y - 96], [x + 16, y - 88]], '#96622f');
    p.line(x - 34, y + 18, x - 38, y + 40, '#96622f', 9);
    p.line(x + 30, y + 18, x + 36, y + 40, '#96622f', 9);
    const blanket = has('saddle-hue') ? '#2a9d8f' : '#e63946';
    p.rr(x - 26, y - 40, 52, 30, 7, blanket);
    p.rect(x - 26, y - 30, 52, 6, '#ffd166');
    p.rect(x - 26, y - 18, 52, 6, '#fff3d6');
    p.circ(x, y - 25, 6, '#ffd166');
  };
  camel(196, 392);
  // big jars right (the tall one changes colour)
  p.jar(468, 388, 1.35, has('jar-hue') ? '#e63946' : '#2a9d8f');
  p.jar(518, 400, 1.0, '#9d4edd');
  p.jar(428, 404, 0.85, '#ffb703');
  // patterned rug bottom-left (its stripes swap in the twin)
  const rugCols = has('rug-stripes')
    ? ['#2a9d8f', '#fff3d6', '#e63946', '#ffd166']
    : ['#e63946', '#ffd166', '#2a9d8f', '#fff3d6'];
  p.poly([[26, 442], [196, 442], [176, 404], [46, 404]], rugCols[0]);
  p.poly([[44, 436], [178, 436], [166, 412], [56, 412]], rugCols[1]);
  p.poly([[62, 430], [160, 430], [152, 418], [70, 418]], rugCols[2]);
  p.poly([[92, 428], [111, 416], [130, 428], [111, 434]], rugCols[3]);
  // crates, sacks and scattered pebbles
  p.rr(306, 392, 52, 42, 5, '#a9713d');
  p.line(306, 392, 358, 434, '#8a5a2b', 4); p.line(358, 392, 306, 434, '#8a5a2b', 4);
  p.ell(384, 418, 24, 19, '#c9a227');
  p.rr(372, 394, 24, 12, 5, '#a8841c');
  const rnd = seeded(55);
  for (let i = 0; i < 26; i++) p.ell(rnd() * 600, 356 + rnd() * 86, 3 + rnd() * 5, 2 + rnd() * 2.4, 'rgba(122,74,43,0.5)');
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 3 — Cloudtop Tea House                                        */
/* ------------------------------------------------------------------ */
export function paintCloudTeaHouse(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#3a6fd8', '#7fb2e8', '#f7c8d8');
  p.glow(520, 66, 120, 'rgba(255,214,150,0.65)');
  p.circ(520, 66, 34, '#ffe3a3');
  p.cloud(110, 62, 0.85, 'rgba(255,255,255,0.85)');
  p.cloud(330, 44, 0.6, 'rgba(255,255,255,0.7)');
  p.cloud(452, 128, 0.55, 'rgba(255,255,255,0.6)');
  // kites (the big diamond changes colour in the twin)
  const kite = (x, y, s, main, tail) => {
    p.poly([[x, y - 34 * s], [x + 24 * s, y], [x, y + 40 * s], [x - 24 * s, y]], main);
    p.poly([[x, y - 34 * s], [x + 24 * s, y], [x, y]], 'rgba(255,255,255,0.35)');
    p.line(x, y - 34 * s, x, y + 40 * s, 'rgba(20,30,60,0.5)', 2);
    p.curve([[x, y + 40 * s], [x - 14 * s, y + 66 * s], [x + 8 * s, y + 92 * s]], 'rgba(20,30,60,0.55)', 2);
    [0.25, 0.55, 0.85].forEach((t, i) => {
      const bx = x + Math.sin(t * 5) * 10 * s, by = y + (40 + t * 52) * s;
      p.poly([[bx - 8 * s, by], [bx + 8 * s, by], [bx, by + 9 * s]], tail[i % tail.length]);
    });
  };
  kite(118, 116, 1.0, has('kite-hue') ? '#2ec4b6' : '#ef476f', ['#ffd166', '#4cc9f0', '#c77dff']);
  kite(196, 76, 0.62, '#ffb703', ['#ef476f', '#2ec4b6']);
  p.bird(84, 196, 0.8, '#ffffff', '#7fb2e8');
  p.bird(520, 180, 0.7, '#ffffff', '#7fb2e8', -1);
  // side islets with a pine and a lantern post
  const islet = (x, y, w) => {
    p.poly([[x - w, y], [x + w, y], [x + w * 0.35, y + 52], [x, y + 74], [x - w * 0.4, y + 50]], '#8a6a4a');
    p.ell(x, y, w, 17, '#57c47e');
    p.ell(x - w * 0.4, y - 4, w * 0.5, 12, '#7ed491');
  };
  islet(88, 318, 74);
  p.pine(66, 322, 0.85, '#17614c', '#2fa35c');
  p.lantern(122, 292, 0.75, '#ffb703', '#ef476f');
  islet(516, 306, 70);
  p.roundTree(540, 312, 0.62);
  if (has('extra-window')) p.window(452, 282, 26, 32, '#ffd166', '#5b3a24');
  // rope bridge to the right islet
  p.curve([[404, 330], [452, 352], [500, 324]], '#6b4423', 4);
  p.curve([[404, 312], [452, 332], [500, 306]], '#6b4423', 3);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, bx = 404 + 96 * t, by = 330 + Math.sin(t * Math.PI) * 14 - 6 * t;
    p.line(bx, by - 18, bx, by, '#8a5a2b', 3);
    p.rr(bx - 8, by, 16, 5, 2, '#a9713d');
  }
  // main floating island
  p.poly([[196, 352], [428, 352], [386, 420], [312, 446], [238, 418]], '#8a6a4a');
  p.poly([[238, 418], [312, 446], [300, 398], [262, 388]], 'rgba(0,0,0,0.16)');
  p.ell(312, 352, 122, 24, '#57c47e');
  p.ell(258, 344, 70, 17, '#7ed491');
  // tea house: cream walls, teal tiled roof with upturned eaves
  p.rr(232, 238, 164, 112, 8, '#fff3d6');
  p.rect(232, 238, 164, 12, '#f2d8a7');
  [248, 306, 364].forEach((x) => p.rect(x, 238, 8, 112, '#8a5a2b'));
  p.poly([[206, 246], [314, 176], [422, 246], [398, 246], [314, 196], [230, 246]], '#177e89');
  p.poly([[206, 246], [230, 246], [214, 228]], '#0f5e66');
  p.poly([[422, 246], [398, 246], [414, 228]], '#0f5e66');
  for (let i = 0; i < 5; i++) {
    p.line(246 + i * 8, 232 - i * 2, 300, 192 + i * 3, 'rgba(255,255,255,0.22)', 3);
    p.line(382 - i * 8, 232 - i * 2, 328, 192 + i * 3, 'rgba(255,255,255,0.22)', 3);
  }
  p.rr(300, 162, 28, 16, 6, '#0f5e66');
  // clock under the eaves (the hour hand moves in the twin)
  p.circ(314, 222, 19, '#fff8e6');
  p.ring(314, 222, 19, '#5b3a24', 4);
  const hourAngle = has('clock-hour') ? -Math.PI / 6 : -Math.PI / 2 + 0.0;
  p.line(314, 222, 314 + Math.cos(hourAngle - Math.PI / 2 + Math.PI / 2) * 0 + Math.sin(has('clock-hour') ? 2.1 : 0) * 10,
    222 - Math.cos(has('clock-hour') ? 2.1 : 0) * 10, '#2b2d42', 4);
  p.line(314, 222, 326, 228, '#2b2d42', 3);
  p.circ(314, 222, 3, '#ef476f');
  // windows + door + hanging teapot sign
  p.window(250, 268, 36, 42, '#ffd166', '#5b3a24');
  p.window(344, 268, 36, 42, '#ffd166', '#5b3a24');
  p.rr(296, 282, 38, 68, 17, '#e63946');
  p.rr(302, 288, 26, 62, 12, '#ef476f');
  p.circ(327, 318, 3.4, '#ffd166');
  p.line(404, 252, 404, 272, '#5b3a24', 3);
  p.rr(378, 272, 52, 40, 8, '#5b3a24');
  p.ell(402, 294, 13, 10, '#ffd166');
  p.poly([[413, 290], has('sign-spout') ? [424, 302] : [424, 282], [414, 298]], '#ffd166');
  p.ring(390, 292, 6, '#ffd166', 3);
  p.circ(402, 282, 3.4, '#ffd166');
  // bunting between the eaves (the middle flag changes colour)
  const flagCols = ['#ef476f', '#ffb703', '#2ec4b6', '#c77dff', '#4cc9f0'];
  const cols = flagCols.slice();
  if (has('flag-hue')) cols[2] = '#ff8fab';
  p.bunting(222, 252, 406, 252, 26, cols, 7, 18);
  // terrace: table, teapot, cups, plant pots (one pot loses its flower)
  p.ell(258, 356, 30, 7, '#8a5a2b');
  p.rect(254, 356, 8, 22, '#6b4423');
  p.ell(250, 346, 12, 9, '#4361ee');
  p.poly([[260, 342], [272, 338], [261, 350]], '#4361ee');
  p.ring(240, 344, 5.5, '#4361ee', 3);
  p.rr(272, 346, 11, 8, 2, '#fff8e6');
  p.curve([[252, 334], [248, 326], [254, 318]], 'rgba(255,255,255,0.85)', 2.6);
  const pot = (x, withFlower, petal) => {
    p.poly([[x - 13, 378], [x + 13, 378], [x + 9, 356], [x - 9, 356]], '#c65d3b');
    p.rect(x - 14, 352, 28, 7, '#a84a2c');
    p.bush(x, 350, 0.55, '#2fa35c');
    if (withFlower) p.flower(x, 348, 1.0, petal);
  };
  pot(352, true, '#ef476f');
  pot(392, !has('pot-flower'), '#c77dff');
  // fox curled asleep on the grass (it vanishes in the twin)
  if (!has('sleeping-fox')) {
    p.ell(216, 372, 30, 15, '#e07a3f');
    p.circ(192, 364, 14, '#e07a3f');
    p.poly([[182, 354], [180, 340], [192, 350]], '#e07a3f');
    p.poly([[196, 352], [200, 338], [206, 352]], '#e07a3f');
    p.ell(188, 372, 9, 6, '#fff3d6');
    p.curve([[196, 358], [202, 358], [208, 358]], '#5b3a24', 2.6);
    p.ell(240, 376, 17, 9, '#c65d3b', -0.4);
    p.ell(252, 372, 8, 6, '#fff3d6', -0.4);
  }
  // sea of clouds below
  const cloudRow = (y, s, fill, seed) => {
    const rnd = seeded(seed);
    for (let x = -30; x < 640; x += 74) p.cloud(x + rnd() * 26, y + rnd() * 12, s * (0.8 + rnd() * 0.45), fill);
  };
  cloudRow(428, 1.15, 'rgba(255,240,246,0.95)', 71);
  cloudRow(452, 1.3, 'rgba(255,255,255,0.98)', 83);
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 4 — Firefly Bamboo Grove                                      */
/* ------------------------------------------------------------------ */
export function paintBambooGrove(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#06231f', '#0b3d33', '#14532d');
  p.stars(37, 60, 150, 'rgba(220,255,230,0.8)');
  p.moon(300, 64, 30, '#eaffea');
  p.glow(300, 64, 110, 'rgba(190,255,210,0.25)');
  // bamboo forest backdrop
  const bamboo = (x, h, w, tone) => {
    p.rect(x, 450 - h, w, h, tone);
    for (let y = 450 - h + 34; y < 450; y += 44) p.rect(x, y, w, 4, 'rgba(0,0,0,0.28)');
    p.rect(x + 2, 450 - h, 3, h, 'rgba(255,255,255,0.16)');
  };
  const backStalks = [8, 34, 62, 540, 568, 592, 120, 470];
  backStalks.forEach((x, i) => bamboo(x, 330 + (i % 3) * 40, 13, i % 2 ? '#14532d' : '#17614c'));
  // bamboo leaves
  const leafCluster = (x, y, s, flip = 1) => {
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.34;
      p.ell(x + Math.cos(a) * 26 * s * flip, y + Math.sin(a) * 16 * s, 24 * s, 6 * s, i % 2 ? '#2fa35c' : '#57c47e', a * flip);
    }
  };
  leafCluster(52, 96, 1.0); leafCluster(556, 88, 1.05, -1);
  leafCluster(132, 140, 0.8); leafCluster(472, 148, 0.8, -1);
  leafCluster(96, 210, 0.7); leafCluster(508, 216, 0.72, -1);
  // little shrine gate centre-back with hanging bells
  p.rect(238, 168, 13, 150, '#b23a48');
  p.rect(350, 168, 13, 150, '#b23a48');
  p.rr(206, 138, 188, 17, 8, '#8e2f3c');
  p.rr(222, 178, 156, 12, 6, '#b23a48');
  p.rect(293, 155, 14, 23, '#8e2f3c');
  const bell = (x, y) => {
    p.line(x, y - 14, x, y - 4, '#3a2c1c', 2.4);
    p.ell(x, y + 4, 10, 11, '#ffd166');
    p.rect(x - 10, y + 11, 20, 4, '#c9971c');
    p.circ(x, y + 19, 3, '#c9971c');
  };
  bell(256, 206); bell(344, 206);
  if (!has('gate-bell')) bell(300, 212);
  // ground + pond
  p.rect(0, 318, 600, 132, '#0f3d33');
  p.ell(300, 330, 330, 36, '#17614c');
  p.ell(300, 404, 252, 52, '#0e4d5c');
  p.ell(300, 398, 232, 44, '#146b7d');
  p.ell(300, 388, 60, 10, 'rgba(234,255,234,0.35)');
  const ripples = [[170, 392, 26], [420, 412, 32], [300, 428, 40], [486, 386, 20], [128, 420, 22]];
  ripples.forEach(([x, y, r]) => {
    p.ctx.beginPath(); p.ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
    p.ctx.strokeStyle = 'rgba(190,240,255,0.4)'; p.ctx.lineWidth = 2; p.ctx.stroke();
  });
  // lily pads + lotus (the lotus changes colour)
  const lily = (x, y, s) => {
    p.ell(x, y, 26 * s, 11 * s, '#2fa35c');
    p.poly([[x, y], [x + 26 * s, y - 6 * s], [x + 26 * s, y + 5 * s]], '#146b7d');
    p.ell(x - 8 * s, y - 3 * s, 12 * s, 5 * s, '#57c47e');
  };
  lily(168, 404, 1.0); lily(438, 420, 1.1); lily(352, 384, 0.8); lily(238, 430, 0.9);
  const lotus = (x, y, petal) => {
    [-16, -8, 0, 8, 16].forEach((dx, i) => {
      p.ell(x + dx, y - Math.abs(8 - Math.abs(dx)) * 0.7, 8, 13, petal, dx * 0.03);
      if (i === 2) p.ell(x, y - 6, 6, 9, '#ffd166');
    });
  };
  lotus(438, 408, has('lotus-hue') ? '#c77dff' : '#ff8fab');
  lotus(238, 420, '#ff8fab');
  // frog on a lily (it turns around in the twin)
  const frogFlip = has('frog-turn') ? -1 : 1;
  p.ctx.save(); p.ctx.translate(168, 392); p.ctx.scale(frogFlip, 1);
  p.ell(0, 0, 17, 12, '#57c47e');
  p.circ(-8, -11, 6.5, '#57c47e'); p.circ(7, -11, 6.5, '#57c47e');
  p.circ(-8, -12, 3, '#fff'); p.circ(7, -12, 3, '#fff');
  p.circ(-7, -12, 1.8, '#14213d'); p.circ(8, -12, 1.8, '#14213d');
  p.curve([[-8, 2], [0, 6], [9, 2]], '#17614c', 2.6);
  p.ell(-14, 8, 9, 5, '#2fa35c'); p.ell(15, 8, 9, 5, '#2fa35c');
  p.ctx.restore();
  // stone lanterns (the right one goes dark in the twin)
  const stoneLantern = (x, y, lit) => {
    if (lit) p.glow(x, y - 58, 52, 'rgba(255,205,110,0.45)');
    p.rr(x - 16, y - 8, 32, 10, 3, '#7d8aa0');
    p.rect(x - 6, y - 42, 12, 36, '#8d99ae');
    p.rr(x - 17, y - 72, 34, 32, 5, '#7d8aa0');
    p.rr(x - 10, y - 66, 20, 20, 3, lit ? '#ffd166' : '#22384a');
    p.poly([[x - 24, y - 72], [x, y - 94], [x + 24, y - 72]], '#5c6a80');
    p.circ(x, y - 97, 5, '#5c6a80');
  };
  stoneLantern(108, 356, true);
  stoneLantern(494, 356, !has('dark-lantern'));
  // red panda on a rock, left (it vanishes in the twin)
  p.stone(196, 344, 1.6, '#6b7a90');
  if (!has('red-panda')) {
    p.ell(196, 316, 30, 19, '#c65d3b');
    p.circ(168, 304, 16, '#c65d3b');
    p.poly([[156, 294], [152, 280], [164, 290]], '#c65d3b');
    p.poly([[176, 290], [182, 276], [188, 292]], '#c65d3b');
    p.ell(166, 310, 11, 8, '#fff3d6');
    p.circ(161, 302, 2.8, '#2b1a0c'); p.circ(174, 302, 2.8, '#2b1a0c');
    p.ell(168, 311, 4, 3, '#2b1a0c');
    p.curve([[222, 322], [252, 318], [258, 296]], '#a84a2c', 13);
    p.line(240, 314, 246, 304, '#fff3d6', 6);
    p.line(250, 306, 254, 297, '#fff3d6', 6);
  }
  // bamboo shoots right (one extra shoot appears in the twin)
  const shoot = (x, y, s) => {
    p.poly([[x - 9 * s, y], [x, y - 34 * s], [x + 9 * s, y]], '#7ed491');
    p.line(x - 6 * s, y - 12 * s, x + 6 * s, y - 12 * s, '#2fa35c', 3);
    p.line(x - 4 * s, y - 22 * s, x + 4 * s, y - 22 * s, '#2fa35c', 3);
  };
  shoot(404, 352, 1.0); shoot(434, 356, 0.75);
  if (has('extra-shoot')) shoot(372, 354, 0.85);
  // jar of fireflies on the bank (its glow turns blue in the twin)
  p.jar(316, 348, 0.95, has('firefly-jar') ? 'rgba(120,200,255,0.85)' : 'rgba(255,225,140,0.9)', '#5b3a24');
  [[306, 340], [324, 352], [316, 334], [328, 340]].forEach(([x, y]) => p.circ(x, y, 2.6, '#fff6c9'));
  // drifting fireflies everywhere
  const rnd = seeded(123);
  for (let i = 0; i < 30; i++) {
    const x = 24 + rnd() * 552, y = 90 + rnd() * 300;
    p.glow(x, y, 10, 'rgba(255,240,150,0.5)');
    p.circ(x, y, 2.2, '#fff3a0');
  }
  p.grassTufts(77, 40, 330, 448, 'rgba(126,212,145,0.75)');
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 5 — Velvet Circus at Dusk                                     */
/* ------------------------------------------------------------------ */
export function paintVelvetCircus(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#2b1055', '#7597de', '#f7a072');
  p.stars(41, 70, 170, 'rgba(255,240,220,0.85)');
  p.cloud(96, 52, 0.7, 'rgba(90,60,150,0.5)');
  p.cloud(500, 44, 0.6, 'rgba(90,60,150,0.45)');
  // ferris wheel, back-left (one cabin changes colour)
  const wheel = (cx, cy, r) => {
    p.line(cx, cy, cx - 44, cy + 118, '#3a2c5e', 7);
    p.line(cx, cy, cx + 44, cy + 118, '#3a2c5e', 7);
    p.ring(cx, cy, r, '#ffd166', 4);
    p.ring(cx, cy, r * 0.62, 'rgba(255,209,102,0.6)', 3);
    const cabinCols = ['#ef476f', '#2ec4b6', '#ffb703', '#c77dff', '#4cc9f0', '#ff8fab', '#57c47e', '#f77f00'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      p.line(cx, cy, x, y, 'rgba(255,209,102,0.75)', 2.6);
      const col = has('cabin-hue') && i === 2 ? '#ffffff' : cabinCols[i];
      p.rr(x - 13, y - 2, 26, 20, 6, col);
      p.poly([[x - 15, y - 2], [x, y - 14], [x + 15, y - 2]], '#3a2c5e');
      p.rr(x - 7, y + 3, 14, 9, 3, '#fff3d6');
    }
    p.circ(cx, cy, 11, '#ef476f');
    p.circ(cx, cy, 5, '#ffd166');
  };
  wheel(104, 158, 86);
  // big top tent centre
  const tentX = 318;
  for (let i = 0; i < 8; i++) {
    const x0 = tentX - 128 + i * 32;
    p.poly([[tentX, 96], [x0, 268], [x0 + 32, 268]], i % 2 ? '#fff3d6' : '#d90452');
  }
  p.poly([[tentX, 96], [tentX - 128, 268], [tentX - 96, 268]], 'rgba(0,0,0,0.14)');
  p.rr(tentX - 128, 268, 256, 86, 6, '#f7ead9');
  for (let i = 0; i < 8; i++) p.rect(tentX - 128 + i * 32, 268, 16, 86, i % 2 ? '#e8d5b5' : '#d90452');
  p.rect(tentX - 128, 268, 256, 10, '#8e2f3c');
  // scalloped valance
  for (let i = 0; i < 10; i++) p.ell(tentX - 115 + i * 25.5, 280, 13, 9, i % 2 ? '#ffd166' : '#d90452');
  // flag on the spire (it turns teal in the twin)
  p.line(tentX, 96, tentX, 58, '#3a2c5e', 4);
  p.poly([[tentX, 58], [tentX + 40, 68], [tentX, 80]], has('tent-flag') ? '#2ec4b6' : '#ffd166');
  p.circ(tentX, 54, 6, '#ef476f');
  // entrance arch + ticket sign (price changes)
  p.rr(tentX - 34, 282, 68, 72, 30, '#2b1055');
  p.rr(tentX - 26, 290, 52, 64, 24, '#45186e');
  p.poly([[tentX - 34, 354], [tentX - 6, 300], [tentX - 34, 300]], '#d90452');
  p.poly([[tentX + 34, 354], [tentX + 6, 300], [tentX + 34, 300]], '#d90452');
  p.rr(tentX + 52, 296, 66, 40, 7, '#fff3d6');
  p.text('TICKETS', tentX + 85, 308, 12, '#8e2f3c');
  p.text(has('ticket-price') ? '8' : '5', tentX + 85, 326, 19, '#2b1055');
  // carousel right (the horse faces the other way in the twin)
  const carX = 508;
  p.poly([[carX - 78, 238], [carX, 176], [carX + 78, 238]], '#4361ee');
  for (let i = 0; i < 6; i++) {
    p.poly([[carX, 176], [carX - 78 + i * 26, 238], [carX - 52 + i * 26, 238]], i % 2 ? '#fff3d6' : '#4361ee');
  }
  p.circ(carX, 172, 8, '#ffd166');
  p.rect(carX - 78, 238, 156, 12, '#ffd166');
  p.rect(carX - 5, 250, 10, 92, '#8a5a2b');
  p.ell(carX, 350, 84, 14, '#8e2f3c');
  p.ell(carX, 344, 84, 13, '#c65d3b');
  const horse = (x, y, s, body, flip) => {
    p.ctx.save(); p.ctx.translate(x, y); p.ctx.scale(flip * s, s);
    p.line(0, -34, 0, 34, '#ffd166', 4);
    p.ell(0, 0, 30, 16, body);
    p.poly([[20, -8], [38, -26], [46, -18], [30, 2]], body);
    p.poly([[34, -28], [40, -40], [44, -26]], body);
    p.circ(40, -20, 2.6, '#2b1055');
    p.curve([[24, -22], [14, -30], [8, -14]], '#5b2a6e', 7);
    p.curve([[-28, -6], [-42, 6], [-38, 22]], '#5b2a6e', 8);
    p.line(-20, 12, -28, 30, body, 7); p.line(18, 12, 28, 28, body, 7);
    p.rr(-14, -16, 28, 16, 5, '#ef476f');
    p.rect(-14, -6, 28, 5, '#ffd166');
    p.ctx.restore();
  };
  horse(carX - 42, 302, 0.92, '#f7ead9', has('horse-turn') ? -1 : 1);
  horse(carX + 44, 306, 0.85, '#c77dff', -1);
  // fairground ground + string lights
  p.rect(0, 354, 600, 96, '#4a2c5e');
  p.ell(300, 360, 340, 30, '#5e3a75');
  p.bunting(6, 250, 196, 300, 30, ['#ffd166', '#ef476f', '#2ec4b6', '#ff8fab'], 8, 16);
  p.bunting(430, 268, 596, 240, 24, ['#2ec4b6', '#ffd166', '#c77dff', '#ef476f'], 7, 16);
  const bulbRow = (x1, y1, x2, y2, sag) => {
    p.curve([[x1, y1], [(x1 + x2) / 2, Math.max(y1, y2) + sag], [x2, y2]], 'rgba(20,10,40,0.8)', 2.2);
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
      const col = has('bulb-hue') && i === 4 ? '#2ec4b6' : ['#ffd166', '#ff8fab', '#ffe9b0'][i % 3];
      p.glow(x, y + 8, 15, 'rgba(255,205,110,0.5)');
      p.circ(x, y + 8, 4.6, col);
    }
  };
  bulbRow(180, 210, 452, 196, 42);
  // juggler front-left (a fourth ball appears in the twin)
  const jx = 128, jy = 404;
  p.line(jx - 8, jy, jx - 14, jy + 34, '#2b1055', 9);
  p.line(jx + 8, jy, jx + 16, jy + 34, '#2b1055', 9);
  p.rr(jx - 17, jy - 44, 34, 48, 10, '#2ec4b6');
  p.rect(jx - 17, jy - 30, 34, 8, '#ffd166');
  p.circ(jx, jy - 58, 15, '#f2c29b');
  p.poly([[jx - 16, jy - 66], [jx + 16, jy - 66], [jx, jy - 92]], '#ef476f');
  p.circ(jx, jy - 94, 6, '#ffd166');
  p.circ(jx - 5, jy - 59, 2.4, '#2b1055'); p.circ(jx + 5, jy - 59, 2.4, '#2b1055');
  p.curve([[jx - 6, jy - 50], [jx, jy - 46], [jx + 6, jy - 50]], '#8e2f3c', 2.6);
  p.line(jx - 16, jy - 36, jx - 38, jy - 52, '#f2c29b', 8);
  p.line(jx + 16, jy - 36, jx + 38, jy - 52, '#f2c29b', 8);
  const balls = [[jx - 46, jy - 92, '#ef476f'], [jx, jy - 126, '#ffd166'], [jx + 46, jy - 92, '#4cc9f0']];
  if (has('juggle-ball')) balls.push([jx - 24, jy - 118, '#57c47e']);
  balls.forEach(([x, y, c]) => { p.circ(x, y, 11, c); p.circ(x - 3.5, y - 3.5, 3.4, 'rgba(255,255,255,0.65)'); });
  // popcorn cart front-centre (its stripes change colour)
  const px = 252, py = 404;
  p.rr(px - 44, py - 62, 88, 62, 8, '#fff3d6');
  const stripe = has('popcorn-stripe') ? '#2ec4b6' : '#d90452';
  for (let i = 0; i < 4; i++) p.rect(px - 44 + i * 22, py - 62, 11, 62, stripe);
  p.rr(px - 50, py - 78, 100, 18, 8, stripe);
  p.ell(px, py - 84, 34, 13, '#fff3d6');
  [[-22, -92], [-6, -98], [12, -94], [24, -88], [0, -88]].forEach(([dx, dy]) => p.circ(px + dx, py + dy, 9, '#ffe9b0'));
  p.text('POP', px, py - 30, 17, '#2b1055');
  p.circ(px - 28, py + 8, 13, '#2b1055'); p.circ(px + 28, py + 8, 13, '#2b1055');
  p.circ(px - 28, py + 8, 5, '#ffd166'); p.circ(px + 28, py + 8, 5, '#ffd166');
  // balloon bunch far left
  const balloon = (x, y, c) => {
    p.curve([[x, y + 26], [x + 6, y + 58], [52, 388]], 'rgba(20,10,40,0.6)', 1.8);
    p.ell(x, y, 17, 21, c);
    p.ell(x - 6, y - 7, 5, 8, 'rgba(255,255,255,0.5)', 0.3);
    p.poly([[x - 4, y + 21], [x + 4, y + 21], [x, y + 27]], c);
  };
  balloon(30, 316, '#ef476f'); balloon(58, 300, '#2ec4b6'); balloon(84, 322, '#ffd166');
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 6 — Snowglobe Village Square                                  */
/* ------------------------------------------------------------------ */
export function paintSnowVillage(p, diff) {
  const has = (id) => diff.has(id);
  p.sky('#1d3a6e', '#4a7ab8', '#b8d4f0');
  p.moon(74, 64, 30, '#f4f8ff');
  p.cloud(300, 52, 0.8, 'rgba(220,235,255,0.55)');
  p.cloud(496, 84, 0.65, 'rgba(220,235,255,0.5)');
  p.hills('#dbeafe', 300, 40, 57);
  p.pine(28, 330, 1.0, '#14532d', '#1e7a46');
  p.pine(574, 326, 0.9, '#14532d', '#1e7a46');
  // snow ground + frozen rink
  p.rect(0, 330, 600, 120, '#eaf4ff');
  p.ell(300, 338, 340, 34, '#f7fbff');
  p.ell(316, 414, 196, 34, '#bfe3f5');
  p.ell(316, 410, 176, 28, '#d6effc');
  const skateMarks = [[220, 408], [300, 424], [400, 406], [350, 430]];
  skateMarks.forEach(([x, y]) => {
    p.ctx.beginPath(); p.ctx.ellipse(x, y, 34, 7, 0, 0.2, Math.PI * 1.25);
    p.ctx.strokeStyle = 'rgba(120,170,210,0.65)'; p.ctx.lineWidth = 2.2; p.ctx.stroke();
  });
  // village houses
  const house = (x, y, w, h, wall, roof) => {
    p.rr(x, y - h, w, h, 5, wall);
    p.poly([[x - 10, y - h], [x + w / 2, y - h - 44], [x + w + 10, y - h]], roof);
    p.poly([[x - 10, y - h], [x + w / 2, y - h - 44], [x + w + 10, y - h], [x + w, y - h], [x + w / 2, y - h - 34], [x, y - h]], '#ffffff');
    p.rr(x + w - 26, y - h - 34, 15, 30, 3, '#9c6644');
    p.cloud(x + w - 14, y - h - 48, 0.34, 'rgba(255,255,255,0.85)');
    p.cloud(x + w + 2, y - h - 66, 0.44, 'rgba(255,255,255,0.6)');
  };
  house(96, 340, 104, 88, '#f2d8a7', '#b23a48');
  p.window(112, 282, 30, 36, '#ffd166', '#5b3a24');
  p.window(156, 282, 30, 36, '#ffd166', '#5b3a24');
  p.rr(136, 302, 28, 38, 12, '#6d3b8a');
  if (!has('door-wreath')) {
    p.ring(150, 316, 9, '#1e7a46', 5);
    p.circ(144, 309, 3, '#ef476f'); p.circ(157, 312, 3, '#ffd166');
  }
  house(404, 340, 100, 80, '#cfe8d8', '#2a6e8f');
  p.window(420, 286, 28, 34, '#ffd166', '#5b3a24');
  p.window(462, 286, 28, 34, '#ffd166', '#5b3a24');
  p.rr(442, 304, 26, 36, 11, '#b23a48');
  // clock tower centre (the clock shows a different hour)
  p.rr(268, 196, 64, 146, 6, '#e8dcc4');
  p.rect(268, 196, 64, 12, '#c9b896');
  [238, 282, 326].forEach((y) => p.rect(268, y, 64, 6, '#c9b896'));
  p.poly([[256, 200], [300, 128], [344, 200]], '#2a6e8f');
  p.poly([[256, 200], [300, 128], [344, 200], [332, 200], [300, 142], [268, 200]], '#ffffff');
  p.line(300, 128, 300, 104, '#5b3a24', 4);
  p.poly([[300, 104], [326, 112], [300, 121]], '#ef476f');
  p.circ(300, 216, 24, '#fff8e6');
  p.ring(300, 216, 24, '#5b3a24', 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.circ(300 + Math.sin(a) * 18, 216 - Math.cos(a) * 18, 1.9, '#5b3a24');
  }
  const hourTurns = has('tower-clock') ? 5 : 4;
  const ha = (hourTurns / 12) * Math.PI * 2;
  p.line(300, 216, 300 + Math.sin(ha) * 12, 216 - Math.cos(ha) * 12, '#2b2d42', 4.4);
  p.line(300, 216, 300, 200, '#2b2d42', 3.2);
  p.circ(300, 216, 3.4, '#ef476f');
  p.rr(286, 292, 28, 50, 13, '#5b3a24');
  p.window(282, 252, 36, 30, '#ffd166', '#5b3a24');
  // great pine right with ornaments (one bauble changes colour, star shrinks)
  const pineX = 540, pineY = 368;
  p.rect(pineX - 7, pineY - 26, 14, 28, '#5b3a24');
  p.poly([[pineX, pineY - 196], [pineX - 58, pineY - 92], [pineX + 58, pineY - 92]], '#14532d');
  p.poly([[pineX, pineY - 158], [pineX - 50, pineY - 58], [pineX + 50, pineY - 58]], '#1e7a46');
  p.poly([[pineX, pineY - 118], [pineX - 42, pineY - 24], [pineX + 42, pineY - 24]], '#14532d');
  const starS = has('tree-star') ? 0.55 : 1.0;
  p.ctx.save(); p.ctx.translate(pineX, pineY - 202); p.ctx.scale(starS, starS);
  p.poly([[0, -17], [5, -5], [17, -5], [7, 3], [11, 15], [0, 7], [-11, 15], [-7, 3], [-17, -5], [-5, -5]], '#ffd166');
  p.ctx.restore();
  p.glow(pineX, pineY - 202, 30, 'rgba(255,220,130,0.55)');
  const baubles = [
    [-26, -128, '#ef476f'], [22, -118, '#ffd166'], [-8, -98, '#4cc9f0'],
    [30, -78, '#ef476f'], [-34, -66, '#ffd166'], [4, -52, '#c77dff'], [-18, -36, '#4cc9f0'],
  ];
  baubles.forEach(([dx, dy, c], i) => {
    const col = has('bauble-hue') && i === 2 ? '#57c47e' : c;
    p.circ(pineX + dx, pineY + dy, 7, col);
    p.circ(pineX + dx - 2.4, pineY + dy - 2.4, 2.2, 'rgba(255,255,255,0.8)');
  });
  p.curve([[pineX - 44, pineY - 96], [pineX, pineY - 76], [pineX + 44, pineY - 96]], '#ffd166', 3);
  p.curve([[pineX - 38, pineY - 56], [pineX, pineY - 38], [pineX + 38, pineY - 56]], '#ffd166', 3);
  // snowman left (scarf changes colour; a button vanishes)
  const smX = 64, smY = 404;
  p.ell(smX, smY + 22, 40, 12, 'rgba(160,195,230,0.6)');
  p.circ(smX, smY, 34, '#ffffff');
  p.circ(smX, smY - 46, 24, '#ffffff');
  p.circ(smX, smY - 82, 17, '#ffffff');
  p.circ(smX - 6, smY - 86, 2.8, '#2b2d42'); p.circ(smX + 6, smY - 86, 2.8, '#2b2d42');
  p.poly([[smX, smY - 80], [smX + 22, smY - 76], [smX, smY - 73]], '#f77f00');
  p.curve([[smX - 8, smY - 70], [smX, smY - 66], [smX + 8, smY - 70]], '#2b2d42', 2.4);
  const scarf = has('snowman-scarf') ? '#2a9d8f' : '#e63946';
  p.rr(smX - 17, smY - 68, 34, 11, 5, scarf);
  p.rr(smX + 8, smY - 60, 12, 30, 5, scarf);
  p.rect(smX + 8, smY - 40, 12, 5, '#fff3d6');
  p.circ(smX, smY - 44, 3.6, '#2b2d42');
  if (!has('snowman-button')) p.circ(smX, smY - 30, 3.6, '#2b2d42');
  p.circ(smX, smY - 16, 3.6, '#2b2d42');
  p.line(smX - 22, smY - 50, smX - 46, smY - 72, '#5b3a24', 4.4);
  p.line(smX + 22, smY - 50, smX + 44, smY - 64, '#5b3a24', 4.4);
  p.rr(smX - 15, smY - 108, 30, 9, 4, '#2b2d42');
  p.rr(smX - 10, smY - 128, 20, 22, 4, '#2b2d42');
  p.rect(smX - 10, smY - 114, 20, 6, '#e63946');
  // skater on the rink (she glides the other way in the twin)
  const skFlip = has('skater-turn') ? -1 : 1;
  p.ctx.save(); p.ctx.translate(330, 398); p.ctx.scale(skFlip, 1);
  p.line(-4, 6, -22, 26, '#2b2d42', 7);
  p.line(6, 6, 20, 22, '#2b2d42', 7);
  p.line(-30, 30, -12, 30, '#8d99ae', 3);
  p.line(14, 26, 32, 26, '#8d99ae', 3);
  p.poly([[-13, 8], [13, 8], [8, -26], [-8, -26]], '#ef476f');
  p.ell(0, 10, 17, 7, '#ff8fab');
  p.line(-8, -20, -30, -32, '#f2c29b', 7);
  p.line(8, -20, 28, -10, '#f2c29b', 7);
  p.circ(0, -38, 11, '#f2c29b');
  p.ell(0, -46, 12, 7, '#5b3a24');
  p.circ(0, -53, 5, '#ffd166');
  p.curve([[-8, -32], [-26, -26], [-34, -34]], '#ffd166', 6);
  p.ctx.restore();
  // sled + presents bottom-right (one present vanishes)
  p.curve([[428, 434], [478, 434], [492, 420]], '#8a5a2b', 5);
  p.line(438, 434, 438, 420, '#8a5a2b', 4);
  p.line(472, 434, 472, 420, '#8a5a2b', 4);
  p.rr(426, 408, 58, 13, 5, '#b23a48');
  const present = (x, y, s, box, ribbon) => {
    p.rr(x, y, 30 * s, 24 * s, 3, box);
    p.rect(x + 12 * s, y, 6 * s, 24 * s, ribbon);
    p.rect(x, y + 9 * s, 30 * s, 5 * s, ribbon);
    p.ell(x + 9 * s, y - 4 * s, 7 * s, 4.6 * s, ribbon, -0.5);
    p.ell(x + 21 * s, y - 4 * s, 7 * s, 4.6 * s, ribbon, 0.5);
  };
  present(432, 384, 1.0, '#2a9d8f', '#ffd166');
  if (!has('lost-present')) present(466, 390, 0.82, '#c77dff', '#fff3d6');
  // lamp posts + falling snow
  const lamp = (x, y) => {
    p.glow(x, y - 74, 40, 'rgba(255,220,150,0.5)');
    p.rect(x - 3, y - 66, 6, 66, '#2b3a4a');
    p.rr(x - 11, y - 88, 22, 24, 6, '#2b3a4a');
    p.rr(x - 7, y - 84, 14, 16, 4, '#ffd166');
    p.poly([[x - 14, y - 88], [x, y - 100], [x + 14, y - 88]], '#2b3a4a');
  };
  lamp(226, 368); lamp(382, 368);
  const rnd = seeded(2024);
  for (let i = 0; i < 90; i++) {
    p.circ(rnd() * 600, rnd() * 450, 1.4 + rnd() * 2.4, 'rgba(255,255,255,0.85)');
  }
  p.vignette();
}

/* ------------------------------------------------------------------ */
/* Level 7 — The Moonmoss Grand Atelier (finale)                       */
/* ------------------------------------------------------------------ */
export function paintGrandAtelier(p, diff) {
  const has = (id) => diff.has(id);
  // walls with a subtle diamond pattern, warm floorboards
  p.rect(0, 0, 600, 450, '#14453f');
  const rndWall = seeded(8);
  for (let i = 0; i < 70; i++) {
    const x = rndWall() * 600, y = rndWall() * 330;
    p.poly([[x, y - 7], [x + 7, y], [x, y + 7], [x - 7, y]], 'rgba(126,212,145,0.10)');
  }
  p.rect(0, 336, 600, 114, '#7a4a2b');
  for (let y = 352; y < 450; y += 22) p.line(0, y, 600, y, 'rgba(0,0,0,0.22)', 3);
  for (let x = 40; x < 600; x += 92) p.line(x, 336, x - 26, 450, 'rgba(0,0,0,0.14)', 3);
  p.rect(0, 330, 600, 9, '#5b3a24');
  // arched window left: night sky, moon phase changes in the twin
  p.rr(56, 52, 150, 216, 72, '#5b3a24');
  p.ctx.save();
  p.ctx.beginPath(); p.ctx.roundRect(66, 62, 130, 196, 62); p.ctx.clip();
  const wg = p.ctx.createLinearGradient(0, 60, 0, 260);
  wg.addColorStop(0, '#1b1b4b'); wg.addColorStop(1, '#3a6fd8');
  p.ctx.fillStyle = wg; p.ctx.fillRect(66, 62, 130, 196);
  p.stars(15, 40, 240);
  if (has('moon-phase')) {
    p.circ(150, 118, 24, '#ffe9b0');
    p.circ(162, 110, 20, '#23235e');
  } else {
    p.moon(150, 118, 24);
  }
  p.hills('#123a4a', 228, 26, 19);
  p.pine(92, 256, 0.62, '#0c2e2a', '#14532d');
  p.pine(178, 258, 0.5, '#0c2e2a', '#14532d');
  p.ctx.restore();
  p.line(131, 62, 131, 258, '#5b3a24', 6);
  p.line(66, 160, 196, 160, '#5b3a24', 6);
  p.rr(48, 262, 166, 12, 5, '#6b4423');
  // plant on the sill
  p.poly([[92, 262], [118, 262], [113, 240], [97, 240]], '#c65d3b');
  p.bush(105, 236, 0.6, '#2fa35c');
  p.flower(96, 238, 0.85, '#ff8fab'); p.flower(116, 240, 0.8, '#ffd166');
  // framed painting centre-top (sun becomes moon in the twin)
  p.rr(252, 58, 104, 84, 8, '#8a5a2b');
  p.rr(260, 66, 88, 68, 5, has('painting-sky') ? '#1b1b4b' : '#aee2ff');
  if (has('painting-sky')) {
    p.moon(326, 92, 13, '#ffe9b0');
    p.circ(282, 84, 2.4, '#fff'); p.circ(300, 76, 2, '#fff'); p.circ(276, 104, 2, '#fff');
  } else {
    p.circ(326, 92, 14, '#ffb703');
    p.glow(326, 92, 30, 'rgba(255,205,110,0.6)');
    p.cloud(292, 88, 0.42, 'rgba(255,255,255,0.95)');
  }
  p.poly([[260, 134], [292, 104], [318, 134]], '#2fa35c');
  p.poly([[300, 134], [328, 110], [348, 134]], '#1e7a46');
  // small round frame + wall clock
  p.ring(398, 92, 27, '#8a5a2b', 7);
  p.circ(398, 92, 24, '#fff3d6');
  p.bird(398, 94, 0.85, '#4cc9f0', '#4361ee');
  p.circ(398, 156, 25, '#fff8e6');
  p.ring(398, 156, 25, '#5b3a24', 5);
  p.line(398, 156, 398, 140, '#2b2d42', 4);
  p.line(398, 156, 410, 162, '#2b2d42', 3.4);
  p.circ(398, 156, 3.4, '#ef476f');
  // tall shelves right: jars, books, globe
  const shelf = (y) => { p.rr(438, y, 146, 10, 4, '#6b4423'); };
  p.rect(438, 66, 8, 250, '#5b3a24');
  p.rect(576, 66, 8, 250, '#5b3a24');
  shelf(150); shelf(232); shelf(314);
  p.jar(466, 126, 0.95, has('shelf-jar') ? '#e63946' : '#2a9d8f');
  p.jar(506, 130, 0.8, '#c77dff');
  p.jar(540, 128, 0.88, '#ffb703');
  p.bookRow(452, 232, [15, 12, 17, 13, 15], ['#e63946', '#2a9d8f', '#ffb703', '#4361ee', '#9d4edd'], 52);
  // one book leans the other way in the twin
  p.ctx.save();
  p.ctx.translate(548, 232);
  p.ctx.rotate(has('leaning-book') ? 0.42 : -0.42);
  p.rr(-8, -52, 16, 52, 3, '#ef476f');
  p.rect(-8, -44, 16, 5, '#fff3d6');
  p.ctx.restore();
  // globe on the bottom shelf
  p.circ(486, 282, 27, '#4cc9f0');
  p.ell(476, 272, 13, 9, '#57c47e', -0.4);
  p.ell(498, 292, 11, 8, '#57c47e', 0.5);
  p.ell(490, 262, 8, 5, '#7ed491');
  p.curve([[462, 300], [486, 314], [510, 300]], '#8a5a2b', 5);
  p.rect(480, 310, 12, 6, '#8a5a2b');
  p.jar(544, 292, 0.78, '#57c47e');
  // hanging herb bundles + lanterns from the ceiling
  const herbs = (x, y) => {
    p.line(x, 0, x, y - 26, '#3a2c1c', 2.6);
    p.rr(x - 8, y - 28, 16, 9, 4, '#c9971c');
    for (let i = -2; i <= 2; i++) {
      p.ell(x + i * 7, y + 8, 7, 24, i % 2 ? '#2fa35c' : '#57c47e', i * 0.16);
    }
  };
  herbs(236, 108);
  if (!has('herb-bundle')) herbs(560, 104);
  p.lantern(438, 52, 0.85, '#ffb703', '#9d4edd');
  // star garland + tiny wall shelf so the middle wall feels lived-in
  p.bunting(214, 34, 432, 30, 20, ['#ffd166', '#ff8fab', '#2ec4b6', '#c77dff'], 8, 15);
  p.rr(238, 196, 92, 9, 4, '#6b4423');
  p.jar(262, 178, 0.62, '#ff8fab');
  p.bookRow(288, 196, [11, 9, 12], ['#4361ee', '#ffb703', '#2a9d8f'], 34);
  p.rr(352, 214, 58, 8, 4, '#6b4423');
  p.poly([[368, 214], [392, 214], [387, 196], [373, 196]], '#c65d3b');
  p.bush(380, 192, 0.5, '#2fa35c');
  p.flower(372, 194, 0.75, '#ffd166'); p.flower(390, 196, 0.7, '#ff8fab');
  // workbench centre: potions, open book, candles (one flame goes out)
  p.rr(196, 300, 224, 16, 6, '#8a5a2b');
  p.rect(208, 316, 12, 58, '#6b4423');
  p.rect(396, 316, 12, 58, '#6b4423');
  p.rect(208, 352, 200, 9, '#5b3a24');
  const potion = (x, y, s, liquid) => {
    p.circ(x, y, 17 * s, 'rgba(220,245,255,0.5)');
    p.ell(x, y + 5 * s, 14 * s, 11 * s, liquid);
    p.rect(x - 5 * s, y - 30 * s, 10 * s, 17 * s, 'rgba(220,245,255,0.55)');
    p.rr(x - 6 * s, y - 36 * s, 12 * s, 8 * s, 3 * s, '#c9971c');
    p.circ(x - 6 * s, y + 2 * s, 3 * s, 'rgba(255,255,255,0.7)');
    p.circ(x + 5 * s, y + 8 * s, 2.2 * s, 'rgba(255,255,255,0.6)');
  };
  potion(238, 282, 1.0, '#c77dff');
  potion(278, 288, 0.8, '#2ec4b6');
  potion(368, 284, 0.9, '#ff8fab');
  // open spell book
  p.poly([[296, 300], [326, 290], [326, 268], [296, 276]], '#fff3d6');
  p.poly([[356, 300], [326, 290], [326, 268], [356, 276]], '#f7ead9');
  p.line(326, 268, 326, 290, '#c9b896', 3);
  [304, 312].forEach((x) => p.line(x, 282, x + 14, 278, '#8a7a5c', 2.2));
  [336, 344].forEach((x) => p.line(x, 278, x + 12, 282, '#8a7a5c', 2.2));
  p.text('✦', 314, 292, 13, '#9d4edd');
  // candle trio right of the bench
  const candle = (x, y, h, lit) => {
    p.rr(x - 7, y - h, 14, h, 4, '#f7ead9');
    p.ell(x, y - h, 7, 3.4, '#fff8e6');
    if (lit) {
      p.glow(x, y - h - 10, 26, 'rgba(255,205,110,0.55)');
      p.ell(x, y - h - 9, 4.6, 8.5, '#ffb703');
      p.ell(x, y - h - 7, 2.2, 4.6, '#fff3d6');
    }
  };
  candle(404, 300, 34, true);
  candle(424, 300, 24, !has('candle-flame'));
  // owl on a perch bottom-left (it turns its head in the twin)
  p.line(84, 374, 84, 316, '#5b3a24', 8);
  p.line(52, 320, 118, 320, '#6b4423', 8);
  p.ell(84, 380, 34, 9, '#5b3a24');
  const owlFlip = has('owl-turn') ? -1 : 1;
  p.ctx.save(); p.ctx.translate(84, 288); p.ctx.scale(owlFlip, 1);
  p.ell(0, 0, 24, 30, '#8a5a2b');
  p.ell(0, 8, 16, 20, '#f2d8a7');
  p.poly([[-20, -24], [-14, -38], [-4, -27]], '#8a5a2b');
  p.poly([[20, -24], [14, -38], [4, -27]], '#8a5a2b');
  p.circ(-9, -14, 9.5, '#fff3d6'); p.circ(10, -14, 9.5, '#fff3d6');
  p.circ(-6, -14, 4.4, '#2b1a0c'); p.circ(13, -14, 4.4, '#2b1a0c');
  p.circ(-4.6, -15.6, 1.5, '#fff'); p.circ(14.4, -15.6, 1.5, '#fff');
  p.poly([[-4, -5], [5, -5], [0, 3]], '#ffb703');
  p.ell(-22, 4, 8, 18, '#6b4423', 0.35);
  p.ell(22, 4, 8, 18, '#6b4423', -0.35);
  p.line(-8, 29, -8, 34, '#ffb703', 4); p.line(8, 29, 8, 34, '#ffb703', 4);
  p.ctx.restore();
  // patterned rug (its centre diamond changes colour)
  p.ell(308, 408, 176, 36, '#6d3b8a');
  p.ell(308, 408, 150, 29, '#8e4aa8');
  p.ell(308, 408, 118, 22, '#6d3b8a');
  const diamond = has('rug-diamond') ? '#2ec4b6' : '#ffd166';
  p.poly([[308, 388], [344, 408], [308, 428], [272, 408]], diamond);
  p.poly([[308, 398], [326, 408], [308, 418], [290, 408]], '#ef476f');
  [-120, -72, 72, 120].forEach((dx) => {
    p.poly([[308 + dx, 398], [320 + dx, 408], [308 + dx, 418], [296 + dx, 408]], '#ffd166');
  });
  // stool, stacked books and a sleeping plant corner
  p.ell(168, 392, 30, 10, '#a9713d');
  p.line(150, 396, 142, 430, '#6b4423', 7);
  p.line(186, 396, 194, 430, '#6b4423', 7);
  p.rr(452, 404, 62, 15, 4, '#4361ee');
  p.rr(458, 389, 52, 15, 4, '#e63946');
  p.rr(464, 374, 42, 15, 4, '#2a9d8f');
  p.circ(485, 362, 12, '#ffd166');
  p.ring(485, 362, 12, '#c9971c', 3);
  p.vignette();
}

/** All seven painters by level key. */
export const PAINTERS = {
  cottage: paintCottageGarden,
  market: paintDesertMarket,
  teahouse: paintCloudTeaHouse,
  grove: paintBambooGrove,
  circus: paintVelvetCircus,
  snow: paintSnowVillage,
  atelier: paintGrandAtelier,
};
