// input.js — mouse and keyboard for the hunt: click either picture, move
// the twin lens with the pointer, or steer the teal crosshair with the
// arrow keys / WASD and confirm with Enter or Space.

/** Convert a pointer event on a panel canvas into 600x450 scene space. */
export function scenePoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 600,
    y: ((event.clientY - rect.top) / rect.height) * 450,
  };
}

/**
 * Wire both panels. Handlers: pick(x, y, panel), hover(x, y, panel),
 * leave(). The same spot on either picture counts, so both panels behave
 * identically and report which one was touched for feedback placement.
 */
export function attachPanels(panels, handlers) {
  for (const [panel, canvas] of Object.entries(panels)) {
    canvas.addEventListener('pointerdown', (event) => {
      const point = scenePoint(event, canvas);
      handlers.pick(point.x, point.y, panel, event);
    });
    canvas.addEventListener('pointermove', (event) => {
      const point = scenePoint(event, canvas);
      handlers.hover(point.x, point.y, panel);
    });
    canvas.addEventListener('pointerleave', () => handlers.leave(panel));
  }
}

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

/**
 * Keyboard control. `game` supplies: moveCrosshair(dx, dy, fast),
 * confirmCrosshair(), hint(), pause(), help(), mute(), lens(), restart(),
 * closeOverlay(). Returns a detach function.
 */
export function attachKeyboard(game) {
  const onKey = (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (MOVE_KEYS[key]) {
      event.preventDefault();
      const [dx, dy] = MOVE_KEYS[key];
      game.moveCrosshair(dx, dy, event.shiftKey);
      return;
    }
    switch (key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        game.confirmCrosshair();
        break;
      case 'h': game.hint(); break;
      case 'p': game.pause(); break;
      case '?': game.help(); break;
      case 'm': game.mute(); break;
      case 'z': game.lens(); break;
      case 'r': game.restart(); break;
      case 'Escape': game.closeOverlay(); break;
      default: break;
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
