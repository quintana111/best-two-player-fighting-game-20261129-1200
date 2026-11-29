// Match flow: scenes, rounds, timer, KO slow-mo and the winner.
// One job: the state machine that turns fighter state into a match.
import { ARENA } from './config.js';
import { createFighter, fighterCanAct, applyMovement, startMove } from './fighters.js';
import { moveIsActive, moveTotalFrames, attackBox, bodyBox, boxesOverlap, applyHit, spawnSpecialProjectile } from './moves.js';
import { stepPhysics, separateFighters, stepProjectiles } from './physics.js';
import { P1_KEYS, P2_KEYS, aiDecide } from './input.js';
import { SoundBank } from './audio.js';

export function createMatch() {
  return {
    scene: 'title', // title | versus | fight | ko | winner
    sceneT: 0,
    round: 1,
    timer: ARENA.roundTime,
    tick: 0,
    p1: createFighter('kaze', 420, 1),
    p2: createFighter('rokka', 860, -1),
    hitstop: 0,
    shake: 0,
    slowmo: 0,
    sparks: [],
    floaters: [],
    projectiles: [],
    winner: null,
    matchWinner: null,
    audio: new SoundBank(),
    aiP2: false,
    banner: '',
    bannerSub: '',
  };
}

export function startRound(match) {
  match.p1 = createFighter('kaze', 420, 1);
  match.p2 = createFighter('rokka', 860, -1);
  match.p1.roundsWon = match.roundsWonP1 ?? 0;
  match.p2.roundsWon = match.roundsWonP2 ?? 0;
  match.timer = ARENA.roundTime;
  match.sparks = [];
  match.floaters = [];
  match.projectiles = [];
  match.hitstop = 0;
  match.shake = 0;
  match.slowmo = 0;
  match.winner = null;
  match.scene = 'fight';
  match.sceneT = 0;
  match.banner = `ROUND ${match.round}`;
  match.bannerSub = 'FIGHT!';
  match.audio.round();
}

export function startMatch(match) {
  match.round = 1;
  match.roundsWonP1 = 0;
  match.roundsWonP2 = 0;
  match.matchWinner = null;
  match.scene = 'versus';
  match.sceneT = 0;
}

function readIntent(input, map, ai, self, foe, tick) {
  if (ai) return aiDecide(self, foe, tick);
  return {
    left: input.playerHeld(map, 'left'),
    right: input.playerHeld(map, 'right'),
    up: input.playerPressed(map, 'up'),
    down: input.playerHeld(map, 'down'),
    holdBlock: false,
    dash: input.playerPressed(map, 'left') && input.held.has(map.left) ? 0 : 0,
    light: input.playerPressed(map, 'light'),
    heavy: input.playerPressed(map, 'heavy'),
    special: input.playerPressed(map, 'special'),
  };
}

// Double-tap dash: track last tap time per direction in the match object.
function dashIntent(input, map, match, side) {
  const now = match.tick;
  const key = side === 1 ? 'dashP1' : 'dashP2';
  const lastKey = side === 1 ? 'dashP1Last' : 'dashP2Last';
  let dir = 0;
  if (input.playerPressed(map, 'left')) {
    if (match[lastKey] === 'left' && now - match[key] < 14) dir = -1;
    match[lastKey] = 'left'; match[key] = now;
  }
  if (input.playerPressed(map, 'right')) {
    if (match[lastKey] === 'right' && now - match[key] < 14) dir = 1;
    match[lastKey] = 'right'; match[key] = now;
  }
  return dir;
}

export function updateMatch(match, input) {
  match.tick++;
  match.sceneT++;
  if (match.stagedFreeze) return; // Screenshot staging holds one exact frame.
  if (match.shake > 0) match.shake *= 0.85;
  if (match.hitstop > 0) { match.hitstop--; return; }

  if (match.scene === 'title') {
    if (input.anyKey() || input.wasPressed('Enter')) startMatch(match);
    return;
  }
  if (match.scene === 'versus') {
    if (match.sceneT > 90) startRound(match);
    return;
  }
  if (match.scene === 'ko') {
    if (match.slowmo > 0) match.slowmo--;
    if (match.sceneT > 150) {
      if (match.matchWinner) { match.scene = 'winner'; match.sceneT = 0; }
      else { match.round++; startRound(match); }
    }
    stepPhysics(match.p1);
    stepPhysics(match.p2);
    return;
  }
  if (match.scene === 'winner') {
    if (input.wasPressed('KeyR') || input.anyKey() && match.sceneT > 60) {
      match.scene = 'title'; match.sceneT = 0;
      match.p1 = createFighter('kaze', 420, 1);
      match.p2 = createFighter('rokka', 860, -1);
      match.roundsWonP1 = 0; match.roundsWonP2 = 0;
    }
    return;
  }

  // Fight scene.
  if (input.wasPressed('KeyT')) match.aiP2 = !match.aiP2;
  if (input.wasPressed('KeyR')) { startMatch(match); return; }
  match.timer -= 1 / 60;
  if (match.timer <= 0) {
    endRound(match, match.p1.hp === match.p2.hp ? null : match.p1.hp > match.p2.hp ? match.p1 : match.p2, 'TIME UP');
    return;
  }
  const i1 = readIntent(input, P1_KEYS, false, match.p1, match.p2, match.tick);
  const i2 = readIntent(input, P2_KEYS, match.aiP2, match.p2, match.p1, match.tick);
  i1.dash = dashIntent(input, P1_KEYS, match, 1);
  i2.dash = match.aiP2 ? 0 : dashIntent(input, P2_KEYS, match, 2);

  for (const [f, intent, foe] of [[match.p1, i1, match.p2], [match.p2, i2, match.p1]]) {
    if (f.flashT > 0) f.flashT--;
    if (f.stateT !== undefined) f.stateT++;
    if (f.state === 'hit' && f.stateT > 14) { f.state = 'idle'; f.stateT = 0; }
    if (f.state === 'attack') {
      f.moveT++;
      if (f.move === 'special' && f.moveT === 17 && !f.moveHitDone) spawnSpecialProjectile(f, match);
      if (moveIsActive(f) && !f.moveHitDone) {
        const box = attackBox(f);
        if (boxesOverlap(box, bodyBox(foe))) applyHit(f, foe, match);
      }
      if (f.moveT >= moveTotalFrames(f)) { f.state = 'idle'; f.stateT = 0; f.move = null; }
    } else if (fighterCanAct(f)) {
      applyMovement(f, intent, foe);
      if (intent.light) { if (startMove(f, 'light')) match.audio.whiff(); }
      else if (intent.heavy) { if (startMove(f, 'heavy')) match.audio.whiff(); }
      else if (intent.special) { if (startMove(f, 'special')) match.audio.whiff(); }
      if (intent.up && f.onGround) match.audio.jump();
    }
    stepPhysics(f);
  }
  separateFighters(match.p1, match.p2);
  stepProjectiles(match);
  // Sparks and floaters decay.
  for (const s of match.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.3; s.life--; }
  match.sparks = match.sparks.filter((s) => s.life > 0);
  for (const fl of match.floaters) fl.life--;
  match.floaters = match.floaters.filter((fl) => fl.life > 0);

  if (match.banner && match.sceneT > 70) match.banner = '';
  const dead = match.p1.hp <= 0 ? match.p1 : match.p2.hp <= 0 ? match.p2 : null;
  if (dead) {
    const winner = dead === match.p1 ? match.p2 : match.p1;
    endRound(match, winner, 'K.O.');
  }
}

export function endRound(match, winner, how) {
  match.winner = winner;
  match.scene = 'ko';
  match.sceneT = 0;
  match.slowmo = 45;
  match.audio.ko();
  if (winner) {
    winner.state = 'win';
    winner.roundsWon++;
    if (winner === match.p1) match.roundsWonP1 = winner.roundsWon;
    else match.roundsWonP2 = winner.roundsWon;
    const loser = winner === match.p1 ? match.p2 : match.p1;
    loser.state = 'ko';
    loser.hp = Math.max(0, loser.hp);
    match.banner = how;
    match.bannerSub = `${winner.name} TAKES ROUND ${match.round}`;
    if (winner.roundsWon >= ARENA.roundsToWin) match.matchWinner = winner;
  } else {
    match.banner = 'DRAW';
    match.bannerSub = 'NO WINNER THIS ROUND';
    match.p1.state = 'idle';
    match.p2.state = 'idle';
  }
}
