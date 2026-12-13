// Keyboard and pointer in one place: WASD/arrow cursor, Enter confirm, Tab cycle, 1-4
// abilities, Space wait, Esc cancel/undo, H help, M mute, R relight. One-shot presses and
// clicks are queued so a fast press between frames is never lost; pointer movement is read
// as the current logical position each frame.

const KEY_ACTIONS = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Space: 'wait',
  Escape: 'cancel',
  Tab: 'tab',
  Digit1: 'ability1',
  Digit2: 'ability2',
  Digit3: 'ability3',
  Digit4: 'ability4',
  KeyH: 'help',
  KeyM: 'mute',
  KeyR: 'relight',
  KeyC: 'codex',
  KeyT: 'guide',
  KeyO: 'settings',
  KeyV: 'chronicle',
  KeyG: 'atlas',
  KeyB: 'adversary',
  KeyF: 'manual',
  KeyL: 'lore',
  KeyJ: 'drills',
  KeyE: 'colophon',
};

const REPEATABLE = new Set(['up', 'down', 'left', 'right']);

export function createInput(canvas, toLogical) {
  const events = [];
  const pointer = { x: 0, y: 0, inside: false };

  function push(type, payload = {}) {
    events.push({ type, ...payload });
  }

  window.addEventListener('keydown', (event) => {
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    if (event.repeat && !REPEATABLE.has(action)) {
      event.preventDefault();
      return;
    }
    push('key', { action, repeat: event.repeat });
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    if (event.button === 2) push('cancel', {});
    else push('click', { x: point.x, y: point.y });
    event.preventDefault();
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  // A key released while the tab is hidden never sends keyup; nothing is held here, but a
  // blur still ends the pointer session so hover does not stick.
  window.addEventListener('blur', () => {
    pointer.inside = false;
  });

  return {
    /** Drains queued key presses and clicks in the order they arrived. */
    takeEvents() {
      const taken = events.slice();
      events.length = 0;
      return taken;
    },
    /** The latest logical pointer position and whether it is over the canvas. */
    pointer() {
      return pointer;
    },
  };
}
