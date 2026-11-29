// Ember Clash entry point: game loop, scene drawing and the title screen.
// One job: wire input + match + rendering together and run the frame loop.
import { Input } from './input.js';
import { createMatch, updateMatch } from './scenes.js';
import { stageScene } from './shots.js';
import { ARENA, COLORS } from './config.js';
import {
  drawBackground, drawFighter, drawHud, drawSparks, drawProjectiles,
  drawFloaters, drawBanner, drawControlsHint,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = new Input();
const match = createMatch();

const params = new URLSearchParams(window.location.search);
const staged = params.get('scene');
if (staged) stageScene(match, staged);

let lastStatus = '';
function announce(text) {
  if (text !== lastStatus) { status.textContent = text; lastStatus = text; }
}

function drawTitle(tick) {
  drawBackground(ctx, tick);
  ctx.fillStyle = 'rgba(10,4,6,0.45)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ember;
  ctx.font = 'bold 110px sans-serif';
  ctx.fillText('EMBER', 640, 260);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CLASH', 640, 370);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('TWO-PLAYER FIGHTING  •  BEST OF 3 ROUNDS', 640, 420);
  // Versus portraits: Kaze (teal, slim) vs Rokka (orange, broad).
  ctx.fillStyle = '#2fd8c8';
  ctx.fillRect(430, 460, 90, 110);
  ctx.fillStyle = '#0e7d74';
  ctx.fillRect(430, 460, 90, 18);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('P1  KAZE', 475, 600);
  ctx.fillStyle = '#ff7a2f';
  ctx.fillRect(760, 460, 110, 110);
  ctx.fillStyle = '#8a2f0e';
  ctx.fillRect(760, 460, 110, 18);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('P2  ROKKA', 815, 600);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('VS', 640, 540);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  const blink = Math.sin(tick * 0.08) > -0.2;
  if (blink) ctx.fillText('PRESS ANY KEY TO FIGHT', 640, 660);
  drawControlsHint(ctx);
}

function drawVersus(tick) {
  drawBackground(ctx, tick);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2fd8c8';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('KAZE', 400, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Swift Wind  •  fast jabs, quick dash', 400, 340);
  ctx.fillStyle = '#ff7a2f';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('ROKKA', 880, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Heavy Stone  •  long heavy kick, big damage', 880, 340);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('VS', 640, 320);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`ROUND ${match.round}  •  FIRST TO ${ARENA.roundsToWin}`, 640, 420);
}

function drawFight() {
  ctx.save();
  if (match.shake > 0.5) ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  drawBackground(ctx, match.tick);
  drawFighter(ctx, match.p1, match.tick);
  drawFighter(ctx, match.p2, match.tick);
  drawProjectiles(ctx, match.projectiles);
  drawSparks(ctx, match.sparks);
  drawFloaters(ctx, match.floaters);
  ctx.restore();
  drawHud(ctx, match);
  if (match.banner) drawBanner(ctx, match.banner, match.bannerSub, match.banner === 'K.O.' ? '#ff4d2e' : '#ffd23d');
  drawControlsHint(ctx);
}

function drawWinner() {
  drawBackground(ctx, match.tick);
  const w = match.matchWinner;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(w ? `${w.name} WINS!` : 'DRAW', 640, 320);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.fillText(w ? `${w.name} — ${w.title} — takes the Ember Clash, ${w.roundsWon} rounds to ${w === match.p1 ? match.p2.roundsWon : match.p1.roundsWon}.` : '', 640, 370);
  ctx.font = 'bold 22px sans-serif';
  if (Math.sin(match.tick * 0.08) > -0.2) ctx.fillText('PRESS R TO PLAY AGAIN', 640, 440);
  drawControlsHint(ctx);
}

function frame() {
  updateMatch(match, input);
  if (match.scene === 'title') drawTitle(match.tick);
  else if (match.scene === 'versus') drawVersus(match.tick);
  else if (match.scene === 'winner') drawWinner();
  else drawFight();
  if (match.scene === 'fight') announce(`Round ${match.round}. Kaze ${match.p1.hp} health, Rokka ${match.p2.hp} health. ${Math.ceil(match.timer)} seconds left.`);
  else if (match.scene === 'ko') announce(match.bannerSub || 'Knockout.');
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
