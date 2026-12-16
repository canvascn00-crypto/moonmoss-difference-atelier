// main.js — Moonmoss Atelier game flow: start a hunt, judge clicks on
// either picture, run the moon-clock, combos, hints and overlays, and
// remember stars between visits. Drawing lives in scene-art/effects.

import { LEVELS, TOTAL_DIFFS } from './scenes.js';
import { PAINTERS, makePen } from './scene-art.js';
import {
  loadProgress, saveProgress, newHunt, remaining, diffAt, foundAt,
  randomUnfound, starsFor, formatClock,
} from './state.js';
import { createEffects, drawEffects, burst, celebrationBurst } from './effects.js';
import { attachPanels, attachKeyboard } from './input.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  subtitle: $('level-subtitle'), score: $('hud-score'), combo: $('hud-combo'),
  comboWrap: $('hud-combo-wrap'), time: $('hud-time'),
  timeTrack: $('time-track'), timeFill: $('time-fill'), timeSpark: $('time-spark'),
  counterLeft: $('counter-left'), counterFound: $('counter-found'), pips: $('counter-pips'),
  hintBtn: $('btn-hint'), hintCount: $('hint-count'), lensBtn: $('btn-lens'),
  pauseBtn: $('btn-pause'), muteBtn: $('btn-mute'),
  overlay: $('overlay'), overlayTitle: $('overlay-title'),
  overlayBody: $('overlay-body'), overlayActions: $('overlay-actions'),
  toast: $('toast'), floaters: $('floaters'), stage: $('stage'),
  cardLeft: $('panel-left-card'), cardRight: $('panel-right-card'),
  wrapLeft: $('wrap-left'), wrapRight: $('wrap-right'),
};
const sceneCanvases = { left: $('scene-left'), right: $('scene-right') };
const fxCanvases = { left: $('fx-left'), right: $('fx-right') };
const fxCtx = { left: fxCanvases.left.getContext('2d'), right: fxCanvases.right.getContext('2d') };

const progress = loadProgress();
setMuted(progress.muted);
const fx = createEffects();
let hunt = null;
let toastTimer = 0;
let lastTickSecond = -1;
const shotMode = new URLSearchParams(location.search).get('shot');

/* ---------------- scene painting ---------------- */
function paintScenes() {
  const painter = PAINTERS[hunt.level.key];
  const leftPen = makePen(sceneCanvases.left.getContext('2d'));
  const rightPen = makePen(sceneCanvases.right.getContext('2d'));
  painter(leftPen, new Set());
  painter(rightPen, new Set(hunt.level.diffs.map((d) => d.id)));
}

function startLevel(index) {
  hunt = newHunt(index);
  fx.bursts = []; fx.crosses = []; fx.hint = null; fx.markerBorn = {};
  fx.crosshair.active = false;
  lastTickSecond = -1;
  paintScenes();
  closeOverlay(true);
  updateHud();
  showToast(`Level ${index + 1} · ${hunt.level.name} — find ${hunt.level.diffs.length} differences`);
}

/* ---------------- HUD ---------------- */
function updateHud() {
  const left = remaining(hunt);
  els.subtitle.textContent = `Level ${hunt.levelIndex + 1} of ${LEVELS.length} · ${hunt.level.name}`;
  els.score.textContent = hunt.score.toLocaleString('en-US');
  els.combo.textContent = `×${hunt.combo}`;
  els.comboWrap.classList.toggle('hot', hunt.combo >= 3);
  els.time.textContent = formatClock(hunt.timeLeft);
  els.time.parentElement.classList.toggle('danger', hunt.timeLeft <= 15 && hunt.phase === 'playing');
  const share = Math.max(0, hunt.timeLeft / hunt.level.seconds);
  els.timeFill.style.width = `${share * 100}%`;
  els.timeSpark.style.left = `${share * 100}%`;
  els.timeTrack.classList.toggle('low', hunt.timeLeft <= 30);
  els.counterLeft.textContent = left;
  els.counterFound.textContent = `${hunt.found.size} of ${hunt.level.diffs.length} found`;
  els.pips.innerHTML = hunt.level.diffs
    .map((d) => `<i class="${hunt.found.has(d.id) ? 'on' : ''}"></i>`).join('');
  els.hintCount.textContent = `×${hunt.hintsLeft}`;
  els.hintBtn.disabled = hunt.hintsLeft <= 0 || hunt.phase !== 'playing';
  els.pauseBtn.textContent = hunt.phase === 'paused' ? 'Resume' : 'Pause';
  els.muteBtn.textContent = isMuted() ? 'Muted' : 'Sound';
  els.lensBtn.setAttribute('aria-pressed', String(fx.lens.on));
}

function showToast(message, ms = 2600) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), ms);
}

function floater(x, y, panel, text, bad = false) {
  const wrap = panel === 'left' ? els.wrapLeft : els.wrapRight;
  const stageRect = els.stage.getBoundingClientRect();
  const rect = wrap.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `floater${bad ? ' bad' : ''}`;
  el.textContent = text;
  el.style.left = `${rect.left - stageRect.left + (x / 600) * rect.width}px`;
  el.style.top = `${rect.top - stageRect.top + (y / 450) * rect.height}px`;
  els.floaters.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/* ---------------- judging a pick ---------------- */
function pick(x, y, panel) {
  if (!hunt || hunt.phase !== 'playing') return;
  fx.crosshair.x = x; fx.crosshair.y = y;
  if (foundAt(hunt, x, y)) { showToast('Already found — keep hunting'); return; }
  hunt.clicks += 1;
  const diff = diffAt(hunt, x, y);
  if (diff) {
    hunt.found.add(diff.id);
    fx.markerBorn[diff.id] = performance.now();
    burst(fx, diff.x, diff.y);
    const gained = 200 * hunt.combo;
    hunt.score += gained;
    floater(diff.x, diff.y, panel, `+${gained}${hunt.combo > 1 ? `  combo ×${hunt.combo}` : ''}`);
    showToast(`Found: ${diff.label}`);
    sfx.found(hunt.combo);
    hunt.combo = Math.min(8, hunt.combo + 1);
    hunt.comboTimer = 6;
    if (remaining(hunt) === 0) { winLevel(); return; }
  } else {
    hunt.mistakes += 1;
    hunt.combo = 1;
    hunt.comboTimer = 0;
    hunt.timeLeft = Math.max(0, hunt.timeLeft - 5);
    hunt.score = Math.max(0, hunt.score - 50);
    fx.crosses.push({ x, y, born: performance.now(), panel });
    floater(x, y, panel, '−5s', true);
    const card = panel === 'left' ? els.cardLeft : els.cardRight;
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    sfx.wrong();
    if (hunt.timeLeft <= 0) { loseLevel(); return; }
  }
  updateHud();
}

function useHint() {
  if (!hunt || hunt.phase !== 'playing' || hunt.hintsLeft <= 0) return;
  const diff = randomUnfound(hunt);
  if (!diff) return;
  hunt.hintsLeft -= 1;
  hunt.score = Math.max(0, hunt.score - 100);
  hunt.combo = 1;
  fx.hint = { diff, born: performance.now() };
  showToast('Hint: watch the golden rings');
  sfx.hint();
  updateHud();
}

/* ---------------- overlays ---------------- */
function openOverlay(kind, title, bodyHtml, actions) {
  if (hunt.phase === 'playing' || hunt.phase === 'paused') {
    hunt.phaseBeforeOverlay = hunt.phase;
  }
  hunt.phase = kind;
  els.overlayTitle.textContent = title;
  els.overlayBody.innerHTML = bodyHtml;
  els.overlayActions.innerHTML = '';
  for (const action of actions) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    if (action.primary) btn.className = 'primary';
    btn.addEventListener('click', () => { sfx.click(); action.run(); });
    els.overlayActions.appendChild(btn);
  }
  els.overlay.classList.remove('hidden');
  updateHud();
}

/** Close an overlay and restore exactly the phase it interrupted. */
function closeOverlay(silent = false) {
  els.overlay.classList.add('hidden');
  if (!hunt) return;
  if (['help', 'map', 'paused'].includes(hunt.phase)) {
    hunt.phase = hunt.phaseBeforeOverlay === 'paused' ? 'paused' : 'playing';
    hunt.phaseBeforeOverlay = null;
  }
  if (!silent) updateHud();
}

function showHelp() {
  if (hunt.phase === 'help') { closeOverlay(); return; }
  openOverlay('help', 'How to play', `
    <p>Two pictures, <b>almost</b> identical. Click every difference on
    <b>either picture</b> before the moon-clock runs out.</p>
    <div class="help-list">
      <div><span class="key">Click</span><span>Mark a difference. A wrong click costs 5 seconds and breaks your combo.</span></div>
      <div><span class="key">Combo</span><span>Finds within 6 seconds of each other multiply your score.</span></div>
      <div><span class="key">Hint · H</span><span>Golden rings pulse around one unfound difference (−100).</span></div>
      <div><span class="key">Lens · Z</span><span>A magnifier that shows the same spot on both pictures at once.</span></div>
      <div><span class="key">Arrows / WASD</span><span>Steer the teal crosshair, <b>Enter</b> to confirm. Shift moves faster.</span></div>
      <div><span class="key">P · M · R</span><span>Pause, mute, restart. <b>?</b> opens this help, <b>Esc</b> closes it.</span></div>
    </div>
    <p style="margin-top:12px">${LEVELS.length} levels · ${TOTAL_DIFFS} differences in all. Earn stars to unlock the next world.</p>`,
  [{ label: 'Back to the hunt', primary: true, run: () => closeOverlay() }]);
}

function showMap() {
  if (hunt.phase === 'map') { closeOverlay(); return; }
  const cells = LEVELS.map((level, i) => {
    const locked = i >= progress.unlocked;
    const stars = progress.stars[level.key] || 0;
    const starHtml = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'off'}">★</span>`).join('');
    return `<button type="button" class="map-cell ${locked ? 'locked' : ''} ${i === hunt.levelIndex ? 'current' : ''}"
      data-level="${i}" ${locked ? 'disabled' : ''}>
      <div class="map-num">${locked ? '🔒 Locked' : `Level ${i + 1}`}</div>
      <div class="map-name">${level.name}</div>
      <div class="map-stars">${starHtml}</div>
      <div class="map-meta">${level.diffs.length} differences · ${formatClock(level.seconds)}</div>
    </button>`;
  }).join('');
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  openOverlay('map', 'Level map', `
    <p>${totalStars} of ${LEVELS.length * 3} stars earned. Pick any unlocked world.</p>
    <div class="map-grid">${cells}</div>`,
  [{ label: 'Back', primary: true, run: () => closeOverlay() }]);
  els.overlayBody.querySelectorAll('.map-cell').forEach((cell) => {
    cell.addEventListener('click', () => {
      const index = Number(cell.dataset.level);
      if (index < progress.unlocked) { sfx.click(); startLevel(index); }
    });
  });
}

function togglePause() {
  if (hunt.phase === 'paused') { closeOverlay(); return; }
  if (hunt.phase !== 'playing') return;
  openOverlay('paused', 'Paused', `<p>${hunt.level.name} is holding its breath.<br>
    <b>${remaining(hunt)} differences</b> still hide in the twin picture.</p>`,
  [
    { label: 'Resume', primary: true, run: () => closeOverlay() },
    { label: 'Restart level', run: () => startLevel(hunt.levelIndex) },
    { label: 'Level map', run: () => { hunt.phase = 'playing'; showMap(); } },
  ]);
}

function winLevel() {
  const stars = starsFor(hunt);
  const timeBonus = Math.round(hunt.timeLeft) * 10;
  hunt.score += timeBonus;
  const key = hunt.level.key;
  const firstClear = !progress.stars[key];
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  progress.best[key] = Math.max(progress.best[key] || 0, hunt.score);
  if (hunt.levelIndex + 1 < LEVELS.length) {
    progress.unlocked = Math.max(progress.unlocked, hunt.levelIndex + 2);
  }
  saveProgress(progress);
  sfx.win();
  celebrationBurst(fx);
  const accuracy = hunt.clicks ? Math.round(((hunt.clicks - hunt.mistakes) / hunt.clicks) * 100) : 100;
  const isFinale = hunt.levelIndex === LEVELS.length - 1;
  const starHtml = [1, 2, 3].map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">★</span>`).join('');
  const actions = [];
  if (!isFinale) actions.push({ label: 'Next level →', primary: true, run: () => startLevel(hunt.levelIndex + 1) });
  actions.push({ label: 'Replay', run: () => startLevel(hunt.levelIndex) });
  actions.push({ label: 'Level map', run: () => { hunt.phase = 'playing'; showMap(); } });
  openOverlay(isFinale ? 'complete' : 'won',
    isFinale ? '🏆 Atelier Master!' : 'Level complete!',
    `<div class="stars-row">${starHtml}</div>
     <p>${isFinale
       ? `Every one of the ${TOTAL_DIFFS} differences found. The Moonmoss Atelier is yours.`
       : `${hunt.level.name} is solved${firstClear ? ' — a new world is unlocked' : ''}.`}</p>
     <div class="result-grid">
       <div class="result-cell"><div class="rc-label">Score</div><div class="rc-value">${hunt.score.toLocaleString('en-US')}</div></div>
       <div class="result-cell"><div class="rc-label">Time left</div><div class="rc-value">${formatClock(hunt.timeLeft)}</div></div>
       <div class="result-cell"><div class="rc-label">Accuracy</div><div class="rc-value">${accuracy}%</div></div>
       <div class="result-cell"><div class="rc-label">Time bonus</div><div class="rc-value">+${timeBonus}</div></div>
     </div>`,
    actions);
  updateHud();
}

function loseLevel() {
  hunt.timeLeft = 0;
  sfx.lose();
  openOverlay('lost', 'The moon-clock ran out',
    `<p><b>${remaining(hunt)} differences</b> were still hiding in ${hunt.level.name}.<br>
     ${hunt.level.tagline}</p>`,
    [
      { label: 'Try again', primary: true, run: () => startLevel(hunt.levelIndex) },
      { label: 'Level map', run: () => { hunt.phase = 'playing'; showMap(); } },
    ]);
  updateHud();
}

/* ---------------- controls ---------------- */
attachPanels(fxCanvases, {
  pick: (x, y, panel) => pick(x, y, panel),
  hover: (x, y, panel) => {
    fx.lens.x = x; fx.lens.y = y; fx.lens.panel = panel;
    fx.crosshair.x = x; fx.crosshair.y = y;
  },
  leave: () => {},
});
attachKeyboard({
  moveCrosshair: (dx, dy, fast) => {
    if (!hunt || hunt.phase !== 'playing') return;
    fx.crosshair.active = true;
    const step = fast ? 34 : 13;
    fx.crosshair.x = Math.min(596, Math.max(4, fx.crosshair.x + dx * step));
    fx.crosshair.y = Math.min(446, Math.max(4, fx.crosshair.y + dy * step));
    fx.lens.x = fx.crosshair.x; fx.lens.y = fx.crosshair.y;
  },
  confirmCrosshair: () => {
    if (!hunt) return;
    if (hunt.phase !== 'playing') {
      const primary = els.overlayActions.querySelector('button.primary');
      if (primary && !els.overlay.classList.contains('hidden')) primary.click();
      return;
    }
    fx.crosshair.active = true;
    pick(fx.crosshair.x, fx.crosshair.y, 'left');
  },
  hint: useHint,
  pause: togglePause,
  help: showHelp,
  mute: toggleMute,
  lens: toggleLens,
  restart: () => { if (hunt && hunt.phase === 'playing') startLevel(hunt.levelIndex); },
  closeOverlay: () => {
    if (['help', 'map', 'paused'].includes(hunt.phase)) closeOverlay();
  },
});

function toggleMute() {
  setMuted(!isMuted());
  progress.muted = isMuted();
  saveProgress(progress);
  updateHud();
  if (!isMuted()) sfx.click();
}
function toggleLens() {
  fx.lens.on = !fx.lens.on;
  sfx.click();
  updateHud();
}
$('btn-map').addEventListener('click', () => { sfx.click(); showMap(); });
$('btn-help').addEventListener('click', () => { sfx.click(); showHelp(); });
els.muteBtn.addEventListener('click', toggleMute);
els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', toggleLens);
els.pauseBtn.addEventListener('click', () => { sfx.click(); togglePause(); });
$('btn-restart').addEventListener('click', () => { sfx.click(); startLevel(hunt.levelIndex); });

/* ---------------- main loop ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (hunt && hunt.phase === 'playing' && !shotMode) {
    hunt.timeLeft -= dt;
    if (hunt.comboTimer > 0) {
      hunt.comboTimer -= dt;
      if (hunt.comboTimer <= 0 && hunt.combo > 1) { hunt.combo = 1; updateHud(); }
    }
    const whole = Math.ceil(hunt.timeLeft);
    if (hunt.timeLeft <= 15 && whole !== lastTickSecond && hunt.timeLeft > 0) {
      lastTickSecond = whole;
      sfx.tick();
    }
    if (hunt.timeLeft <= 0) loseLevel();
    else updateHud();
  }
  if (hunt) {
    drawEffects(fxCtx.left, sceneCanvases.left, hunt, fx, 'left', now);
    drawEffects(fxCtx.right, sceneCanvases.right, hunt, fx, 'right', now);
  }
  requestAnimationFrame(frame);
}

/* ---------------- deterministic screenshot states ----------------
   ?shot=cover|map|hard|circus|win poses the real game mid-hunt so
   screenshots show genuine renders: real markers, counters, overlays. */
function poseForScreenshot(kind) {
  const markFound = (ids) => ids.forEach((id) => {
    hunt.found.add(id);
    fx.markerBorn[id] = performance.now() - 4000;
  });
  if (kind === 'cover') {
    startLevel(0);
    markFound(['lantern-hue', 'hero-flower', 'sign-number']);
    hunt.score = 1450; hunt.combo = 3; hunt.timeLeft = 107; hunt.clicks = 3;
  } else if (kind === 'map') {
    progress.unlocked = 6;
    progress.stars = { cottage: 3, market: 3, teahouse: 2, grove: 3, circus: 2 };
    startLevel(2);
    markFound(['kite-hue', 'sleeping-fox']);
    hunt.score = 900; hunt.timeLeft = 96;
    showMap();
  } else if (kind === 'hard') {
    startLevel(6);
    markFound(['moon-phase', 'owl-turn', 'rug-diamond']);
    hunt.score = 1980; hunt.combo = 4; hunt.timeLeft = 74; hunt.clicks = 4; hunt.mistakes = 1;
    fx.lens.on = true; fx.lens.x = 322; fx.lens.y = 278;
    const target = hunt.level.diffs.find((d) => d.id === 'leaning-book');
    fx.hint = { diff: target, born: performance.now() - 900 };
    setInterval(() => { fx.hint = { diff: target, born: performance.now() - 900 }; }, 1400);
  } else if (kind === 'circus') {
    startLevel(4);
    markFound(['tent-flag', 'juggle-ball', 'horse-turn']);
    hunt.score = 1640; hunt.combo = 3; hunt.timeLeft = 88; hunt.clicks = 3; hunt.hintsLeft = 2;
    const target = hunt.level.diffs.find((d) => d.id === 'ticket-price');
    fx.hint = { diff: target, born: performance.now() - 900 };
    setInterval(() => { fx.hint = { diff: target, born: performance.now() - 900 }; }, 1400);
  } else if (kind === 'win') {
    startLevel(0);
    markFound(hunt.level.diffs.map((d) => d.id));
    hunt.score = 1200; hunt.timeLeft = 83; hunt.clicks = 6; hunt.mistakes = 0;
    winLevel();
  }
  els.toast.classList.add('hidden');
  updateHud();
}

startLevel(0);
if (shotMode) poseForScreenshot(shotMode);
requestAnimationFrame(frame);

// A small handle for automated play-testing in a real browser.
window.__moonmoss = {
  get hunt() { return hunt; },
  get fx() { return fx; },
  pick, startLevel, useHint, showHelp, showMap, togglePause, closeOverlay,
  levels: LEVELS,
};
