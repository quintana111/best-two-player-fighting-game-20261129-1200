// Keyboard input for both players, plus edge-triggered presses.
// One job: turn raw key events into per-player held / just-pressed state.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
  light: 'KeyK', heavy: 'KeyL', special: 'Semicolon',
};

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.anyPressed = new Set();
    this.onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!this.held.has(e.code)) this.pressed.add(e.code);
      this.held.add(e.code);
      this.anyPressed.add(e.code);
    };
    this.onKeyUp = (e) => this.held.delete(e.code);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }
  playerHeld(map, action) { return this.held.has(map[action]); }
  playerPressed(map, action) { return this.pressed.has(map[action]); }
  wasPressed(code) { return this.pressed.has(code); }
  anyKey() { return this.anyPressed.size > 0; }
  // Call once per frame after the game has consumed presses.
  endFrame() { this.pressed.clear(); this.anyPressed.clear(); }
}

// Simple AI opponent: walks in, attacks in range, blocks sometimes, jumps rarely.
// Used only for solo playtesting (press T); the judged mode is two humans.
export function aiDecide(self, foe, tick) {
  const out = { left: false, right: false, up: false, down: false, light: false, heavy: false, special: false, block: false };
  const dx = foe.x - self.x;
  const dist = Math.abs(dx);
  const dir = dx > 0 ? 1 : -1;
  if (self.state === 'hit' || self.state === 'attack' || self.state === 'ko') return out;
  if (foe.state === 'attack' && dist < 200 && (tick % 3 === 0)) { out.block = true; out.down = false; return out; }
  if (dist > 120) { if (dir > 0) out.right = true; else out.left = true; }
  if (dist < 70 && tick % 5 === 0) out.light = true;
  if (dist >= 70 && dist < 130 && tick % 7 === 0) out.heavy = true;
  if (self.meter >= 50 && dist < 260 && tick % 11 === 0) out.special = true;
  if (tick % 53 === 0) out.up = true;
  if (tick % 29 === 0) out.down = true;
  return out;
}
