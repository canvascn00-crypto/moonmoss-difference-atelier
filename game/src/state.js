// state.js — one hunt's live state plus the saved progress (stars, unlocks,
// mute) kept in localStorage. Pure bookkeeping; drawing lives elsewhere.

import { LEVELS } from './scenes.js';

const SAVE_KEY = 'moonmoss-atelier-v1';

export function loadProgress() {
  const fallback = { unlocked: 1, stars: {}, best: {}, muted: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      unlocked: Math.min(Math.max(1, parsed.unlocked || 1), LEVELS.length),
      stars: parsed.stars || {},
      best: parsed.best || {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
}

/** Fresh state for one attempt at a level. */
export function newHunt(levelIndex) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    level,
    found: new Set(),
    timeLeft: level.seconds,
    score: 0,
    combo: 1,
    comboTimer: 0,
    hintsLeft: level.hints,
    clicks: 0,
    mistakes: 0,
    startedAt: performance.now(),
    phase: 'playing', // playing | paused | help | map | won | lost | complete
    phaseBeforeOverlay: null,
  };
}

export function remaining(hunt) {
  return hunt.level.diffs.length - hunt.found.size;
}

/** Nearest unfound difference within its click radius, or null. */
export function diffAt(hunt, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of hunt.level.diffs) {
    if (hunt.found.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < bestDist) { best = diff; bestDist = dist; }
  }
  return best;
}

/** Already-found difference at a point (clicking it again is not a mistake). */
export function foundAt(hunt, x, y) {
  return hunt.level.diffs.find(
    (diff) => hunt.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  ) || null;
}

export function randomUnfound(hunt) {
  const left = hunt.level.diffs.filter((diff) => !hunt.found.has(diff.id));
  if (!left.length) return null;
  return left[Math.floor(Math.random() * left.length)];
}

/** Stars reward speed and accuracy: 3 is a clean, quick hunt. */
export function starsFor(hunt) {
  const accuracy = hunt.clicks ? (hunt.clicks - hunt.mistakes) / hunt.clicks : 1;
  const timeShare = hunt.timeLeft / hunt.level.seconds;
  if (hunt.mistakes === 0 && timeShare > 0.3) return 3;
  if (accuracy >= 0.75 && timeShare > 0.12) return 3;
  if (accuracy >= 0.55) return 2;
  return 1;
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
