// Deterministic screenshot staging: URL params the game itself honours.
// One job: ?scene=title|fight|special|ko sets up that exact scene for a real render.
import { createMatch, startRound, startMatch } from './scenes.js';
import { startMove } from './fighters.js';
import { sparkBurst } from './moves.js';
import { ARENA } from './config.js';

export function stageScene(match, scene) {
  if (scene === 'title') {
    match.scene = 'title';
    match.sceneT = 30;
    return;
  }
  if (scene === 'fight') {
    match.roundsWonP1 = 1;
    match.roundsWonP2 = 0;
    match.round = 2;
    startRound(match);
    match.stagedFreeze = true;
    match.p1.x = 540;
    match.p2.x = 700;
    match.p1.hp = 62;
    match.p2.hp = 48;
    match.p1.meter = 42;
    match.p2.meter = 66;
    match.timer = 47;
    match.sceneT = 80;
    match.banner = '';
    startMove(match.p2, 'heavy');
    match.p2.moveT = 13;
    match.sparks.push(...sparkBurst(660, 500, '#ffd23d', 12));
    match.floaters.push({ x: 660, y: 420, text: '11', life: 30, color: '#ffd23d' });
    return;
  }
  if (scene === 'special') {
    match.roundsWonP1 = 0;
    match.roundsWonP2 = 1;
    match.round = 2;
    startRound(match);
    match.stagedFreeze = true;
    match.p1.x = 420;
    match.p2.x = 900;
    match.p1.hp = 74;
    match.p2.hp = 81;
    match.p1.meter = 20;
    match.p2.meter = 100;
    match.timer = 33;
    match.sceneT = 80;
    match.banner = '';
    match.projectiles.push({ x: 620, y: 500, vx: 11, owner: match.p1, damage: 16, life: 80 });
    startMove(match.p1, 'special');
    match.p1.moveT = 20;
    match.sparks.push(...sparkBurst(620, 500, '#ff9a3d', 8));
    return;
  }
  if (scene === 'ko') {
    match.roundsWonP1 = 1;
    match.roundsWonP2 = 1;
    match.round = 3;
    startRound(match);
    match.stagedFreeze = true;
    match.p1.x = 560;
    match.p2.x = 700;
    match.p1.hp = 23;
    match.p2.hp = 0;
    match.p1.meter = 88;
    match.p2.meter = 12;
    match.timer = 12;
    match.p2.state = 'ko';
    match.p1.state = 'win';
    match.p1.roundsWon = 2;
    match.roundsWonP1 = 2;
    match.matchWinner = match.p1;
    match.scene = 'ko';
    match.sceneT = 40;
    match.banner = 'K.O.';
    match.bannerSub = 'KAZE WINS THE MATCH';
    match.sparks.push(...sparkBurst(680, 480, '#ffd23d', 16));
    return;
  }
  // Default: title.
  match.scene = 'title';
}
