// Physics: gravity, ground, walls and fighter separation.
// One job: integrate velocity and keep fighters inside the arena.
import { ARENA } from './config.js';
import { fighterHeight } from './fighters.js';

export function stepPhysics(f) {
  if (f.state === 'ko') return;
  f.vy += ARENA.gravity;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= ARENA.groundY) {
    f.y = ARENA.groundY;
    f.vy = 0;
    f.onGround = true;
    if (f.state === 'jump') f.state = 'idle';
  } else {
    f.onGround = false;
  }
  const half = f.def.width / 2;
  f.x = Math.max(ARENA.leftWall + half, Math.min(ARENA.rightWall - half, f.x));
  // Friction on the ground when not walking.
  if (f.onGround && f.state !== 'walk' && f.state !== 'attack') f.vx *= 0.7;
  if (Math.abs(f.vx) < 0.1) f.vx = 0;
}

// Push overlapping fighters apart so they never stand inside each other.
export function separateFighters(a, b) {
  const minDist = (a.def.width + b.def.width) / 2 + 4;
  const dx = b.x - a.x;
  if (Math.abs(dx) >= minDist) return;
  const push = (minDist - Math.abs(dx)) / 2;
  const dir = dx >= 0 ? 1 : -1;
  a.x -= dir * push;
  b.x += dir * push;
  a.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, a.x));
  b.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, b.x));
}

export function stepProjectiles(match) {
  for (const p of match.projectiles) {
    p.x += p.vx;
    p.life--;
    const foe = p.owner === match.p1 ? match.p2 : match.p1;
    const foeBox = { x: foe.x - foe.def.width / 2, y: foe.y - fighterHeight(foe), w: foe.def.width, h: fighterHeight(foe) };
    if (p.x > foeBox.x && p.x < foeBox.x + foeBox.w && p.y > foeBox.y && p.y < foeBox.y + foeBox.h) {
      foe.hp = Math.max(0, foe.hp - (foe.blocking ? 3 : p.damage));
      foe.flashT = 6;
      foe.state = foe.blocking ? 'block' : 'hit';
      foe.stateT = 0;
      foe.vx = Math.sign(p.vx) * 7;
      match.hitstop = 6;
      match.shake = 8;
      match.sparks.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: 16, color: '#ffd23d', size: 6 });
      match.floaters.push({ x: foe.x, y: foe.y - 160, text: String(foe.blocking ? 3 : p.damage), life: 36, color: '#ffd23d' });
      match.audio.hit(true);
      p.life = 0;
    }
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < ARENA.width);
}
