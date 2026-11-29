// Moves, hit detection and damage: ranges, recovery, hitstop and meter.
// One job: resolve attacks into hits, blocks, sparks and damage numbers.
import { MOVE_DEFS } from './config.js';
import { fighterHeight, startMove } from './fighters.js';

export { startMove };

export function moveIsActive(f) {
  if (f.state !== 'attack' || !f.move) return false;
  const d = MOVE_DEFS[f.move];
  return f.moveT >= d.startup && f.moveT < d.startup + d.active;
}

export function moveTotalFrames(f) {
  const d = MOVE_DEFS[f.move];
  return d.startup + d.active + d.recovery;
}

// Attack hitbox in world space, reaching forward from the fighter.
export function attackBox(f) {
  const d = MOVE_DEFS[f.move];
  const reach = d.range;
  const x0 = f.facing > 0 ? f.x : f.x - reach;
  const top = f.y - d.height;
  return { x: x0, y: top, w: reach, h: d.height };
}

export function bodyBox(f) {
  return { x: f.x - f.def.width / 2, y: f.y - fighterHeight(f), w: f.def.width, h: fighterHeight(f) };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Apply one hit: blocked hits chip and push, clean hits damage, stun and knock back.
export function applyHit(attacker, defender, match) {
  const d = MOVE_DEFS[attacker.move];
  const blocked = defender.blocking && defender.onGround;
  const dmg = blocked ? d.chip : Math.round(d.damage * defender.def.weight * 10) / 10;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.flashT = 6;
  if (blocked) {
    defender.state = 'block';
    defender.stateT = 0;
    defender.vx = attacker.facing * 3;
    match.hitstop = 4;
    match.sparks.push(...sparkBurst(attacker.x + attacker.facing * d.range * 0.7, defender.y - 90, '#9fd8ff', 6));
    match.floaters.push({ x: defender.x, y: defender.y - 150, text: 'BLOCK', life: 30, color: '#9fd8ff' });
    match.audio.block();
  } else {
    defender.state = 'hit';
    defender.stateT = 0;
    defender.vx = attacker.facing * d.knockback;
    defender.vy = d.damage >= 11 ? -3 : 0;
    if (defender.vy < 0) defender.onGround = false;
    match.hitstop = d.damage >= 11 ? 7 : 5;
    match.shake = d.damage >= 11 ? 9 : 5;
    match.sparks.push(...sparkBurst(attacker.x + attacker.facing * d.range * 0.7, defender.y - 95, '#ffd23d', 12));
    match.floaters.push({ x: defender.x, y: defender.y - 160, text: String(dmg), life: 36, color: '#ffd23d' });
    match.audio.hit(d.damage >= 11);
  }
  attacker.meter = Math.min(100, attacker.meter + d.meter);
  defender.meter = Math.min(100, defender.meter + 4);
  attacker.moveHitDone = true;
}

export function sparkBurst(x, y, color, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const sp = 2 + Math.random() * 5;
    out.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, life: 14 + Math.random() * 10, color, size: 2 + Math.random() * 3 });
  }
  return out;
}

// Fireball-style projectile spawned by the special move.
export function spawnSpecialProjectile(attacker, match) {
  const d = MOVE_DEFS.special;
  match.projectiles.push({
    x: attacker.x + attacker.facing * 60,
    y: attacker.y - 100,
    vx: attacker.facing * d.projectileSpeed,
    owner: attacker,
    damage: d.damage,
    life: 90,
  });
  match.audio.special();
}
