// Fighter state: creation, movement intent and per-frame state machine.
// One job: own the fighter object and how it moves, jumps, blocks and dashes.
import { ARENA, FIGHTER_DEFS, MOVE_DEFS } from './config.js';

export function createFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    defId, def,
    name: def.name, title: def.title,
    x, y: ARENA.groundY, vx: 0, vy: 0,
    facing, // 1 = faces right, -1 = faces left
    hp: def.hp, maxHp: def.hp,
    meter: 0,
    state: 'idle', // idle | walk | jump | crouch | block | attack | hit | ko | win
    stateT: 0,
    move: null, moveT: 0, moveHitDone: false,
    blocking: false, crouching: false,
    onGround: true,
    dashT: 0, dashDir: 0,
    roundsWon: 0,
    walkCycle: 0,
    flashT: 0,
    ai: false,
  };
}

export function fighterHeight(f) {
  return f.crouching || f.state === 'crouch' ? f.def.crouchHeight : f.def.height;
}

export function fighterCanAct(f) {
  return f.state === 'idle' || f.state === 'walk' || f.state === 'crouch' || f.state === 'jump' || f.state === 'block';
}

export function startMove(f, kind) {
  const def = MOVE_DEFS[kind];
  if (kind === 'special' && f.meter < def.meterCost) return false;
  if (kind === 'special') f.meter -= def.meterCost;
  f.move = kind;
  f.moveT = 0;
  f.moveHitDone = false;
  f.state = 'attack';
  f.stateT = 0;
  f.vx = 0;
  return true;
}

// Horizontal movement, jump, crouch, block and dash from held / pressed input.
export function applyMovement(f, intent, foe) {
  if (f.state === 'ko' || f.state === 'win' || f.state === 'hit' || f.state === 'attack') return;
  const toward = foe.x > f.x ? 1 : -1;
  const back = -toward;
  f.facing = toward;
  const wantBack = intent.left ? -1 : intent.right ? 1 : 0;
  f.blocking = f.onGround && wantBack === back && intent.block !== false && (intent.holdBlock || false);
  // Block is holding away from the opponent while on the ground.
  f.blocking = f.onGround && wantBack === back;
  f.crouching = f.onGround && !!intent.down && !f.blocking;
  if (f.blocking) { f.state = 'block'; f.vx = 0; return; }
  if (f.crouching) { f.state = 'crouch'; f.vx = 0; return; }
  if (intent.up && f.onGround) {
    f.vy = f.def.jump;
    f.onGround = false;
    f.state = 'jump';
  }
  if (intent.dash && f.dashT <= 0 && f.onGround) {
    f.dashT = 12;
    f.dashDir = intent.dash;
    f.vx = intent.dash * f.def.speed * 2.6;
  }
  if (f.dashT > 0) { f.dashT--; return; }
  const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  f.vx = dir * f.def.speed;
  if (!f.onGround) { f.state = 'jump'; return; }
  f.state = dir !== 0 ? 'walk' : 'idle';
  if (dir !== 0) f.walkCycle += 0.25;
}
