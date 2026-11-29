// Canvas rendering: arena, fighters, HUD, sparks, banners and screens.
// One job: draw every frame from match state, nothing else.
import { ARENA, COLORS } from './config.js';
import { fighterHeight } from './fighters.js';

export function drawBackground(ctx, tick) {
  const g = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(0.8, COLORS.skyLow);
  g.addColorStop(1, '#3a1414');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Low ember sun.
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(640, 470, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.25)';
  ctx.beginPath();
  ctx.arc(640, 470, 150, 0, Math.PI * 2);
  ctx.fill();
  // Distant temple silhouette.
  ctx.fillStyle = '#2a1218';
  ctx.fillRect(0, 380, ARENA.width, 220);
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 140;
    ctx.fillRect(x, 300 + (i % 3) * 30, 46, 300);
    ctx.beginPath();
    ctx.moveTo(x - 12, 300 + (i % 3) * 30);
    ctx.lineTo(x + 23, 262 + (i % 3) * 30);
    ctx.lineTo(x + 58, 300 + (i % 3) * 30);
    ctx.fill();
  }
  // Stone pillars framing the arena.
  ctx.fillStyle = COLORS.pillar;
  ctx.fillRect(28, 240, 54, 360);
  ctx.fillRect(1198, 240, 54, 360);
  ctx.fillStyle = '#5d2f3a';
  ctx.fillRect(20, 228, 70, 18);
  ctx.fillRect(1190, 228, 70, 18);
  // Ground.
  ctx.fillStyle = COLORS.groundTop;
  ctx.fillRect(0, ARENA.groundY, ARENA.width, 10);
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, ARENA.groundY + 10, ARENA.width, ARENA.height - ARENA.groundY);
  ctx.fillStyle = 'rgba(255,154,61,0.16)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + tick * 0.4) % ARENA.width);
    ctx.fillRect(x, ARENA.groundY + 24 + (i % 4) * 18, 26, 3);
  }
  // Drifting embers.
  for (let i = 0; i < 24; i++) {
    const x = (i * 97 + tick * (0.3 + (i % 3) * 0.2)) % ARENA.width;
    const y = 560 - ((tick * (0.5 + (i % 4) * 0.25) + i * 53) % 560);
    ctx.fillStyle = i % 3 === 0 ? '#ffb347' : '#ff7a2f';
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(tick * 0.05 + i);
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;
}

export function drawFighter(ctx, f, tick) {
  const h = fighterHeight(f);
  const w = f.def.width;
  const x = f.x - w / 2;
  const y = f.y - h;
  const flash = f.flashT > 0;
  ctx.save();
  if (f.state === 'ko') {
    // Fallen fighter, lying flat on the ground (drawn prone, not rotated
    // about the canvas origin).
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, ARENA.groundY + 8, w * 0.9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : f.def.color;
    ctx.fillRect(f.x - h / 2, f.y - 30, h, 30);
    ctx.fillStyle = flash ? '#dddddd' : f.def.dark;
    ctx.fillRect(f.x - h / 2, f.y - 30, 14, 30);
    ctx.fillStyle = flash ? '#ffffff' : f.def.color;
    ctx.fillRect(f.x + h / 2 - 6, f.y - 34, 34, 30);
    ctx.fillStyle = '#14090b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('X', f.x + h / 2 + 11, f.y - 12);
    ctx.restore();
    return;
  }
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, ARENA.groundY + 8, w * 0.62, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = flash ? '#ffffff' : f.def.color;
  const dark = flash ? '#dddddd' : f.def.dark;
  // Legs.
  ctx.fillStyle = dark;
  const step = f.state === 'walk' ? Math.sin(f.walkCycle) * 10 : 0;
  ctx.fillRect(x + 8, f.y - 52, 12, 52);
  ctx.fillRect(x + w - 20 + step, f.y - 52, 12, 52);
  // Torso.
  ctx.fillStyle = body;
  ctx.fillRect(x, y + 52, w, h - 52);
  ctx.fillStyle = dark;
  ctx.fillRect(x, y + 52, w, 8);
  // Belt sash.
  ctx.fillStyle = f.def.accent;
  ctx.fillRect(x, y + 88, w, 8);
  // Head.
  ctx.fillStyle = body;
  ctx.fillRect(x + w / 2 - 15, y + 8, 30, 34);
  // Headband tails (Kaze) / stone brow (Rokka).
  ctx.fillStyle = f.def.accent;
  const wave = Math.sin(tick * 0.15 + f.x * 0.01) * 6;
  if (f.defId === 'kaze') {
    ctx.fillRect(x + w / 2 - 15 - (f.facing > 0 ? 26 : -26), y + 14, 26, 6);
    ctx.fillRect(x + w / 2 - 15 - (f.facing > 0 ? 20 : -20), y + 24 + wave, 20, 5);
  } else {
    ctx.fillRect(x + w / 2 - 15, y + 8, 30, 10);
    ctx.fillRect(x - 4, y + 52, 12, 22);
    ctx.fillRect(x + w - 8, y + 52, 12, 22);
  }
  // Eyes: single determined slit facing the foe.
  ctx.fillStyle = '#14090b';
  ctx.fillRect(f.facing > 0 ? x + w / 2 + 2 : x + w / 2 - 10, y + 22, 8, 5);
  // Arms: guard pose, extended on attack.
  ctx.fillStyle = body;
  if (f.state === 'attack' && f.move) {
    const ext = f.move === 'heavy' ? 52 : f.move === 'special' ? 44 : 30;
    const armY = f.move === 'heavy' ? y + 78 : y + 62;
    ctx.fillRect(f.facing > 0 ? x + w - 6 : x - ext, armY, ext + 10, 13);
    ctx.fillStyle = f.def.accent;
    ctx.fillRect(f.facing > 0 ? x + w + ext - 8 : x - ext, armY - 2, 14, 17);
  } else if (f.state === 'block') {
    ctx.fillRect(f.facing > 0 ? x + w - 4 : x - 12, y + 58, 18, 40);
  } else {
    ctx.fillRect(x + 2, y + 60, 11, 34);
    ctx.fillRect(x + w - 13, y + 60, 11, 34);
  }
  // Crouch: lower the drawn body.
  if (f.crouching || f.state === 'crouch') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, y + h - 18, w, 18);
  }
  ctx.restore();
  // Special-ready glow.
  if (f.meter >= 50 && f.state !== 'ko') {
    ctx.strokeStyle = f.def.accent;
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(tick * 0.2);
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
    ctx.globalAlpha = 1;
  }
}

export function drawHealthBar(ctx, f, x, y, w, flip, label) {
  ctx.fillStyle = COLORS.uiPanel;
  ctx.fillRect(x - 4, y - 4, w + 8, 34);
  ctx.fillStyle = '#2a0d12';
  ctx.fillRect(x, y, w, 16);
  const frac = Math.max(0, f.hp / f.maxHp);
  const barW = w * frac;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, frac > 0.3 ? '#7dff5e' : '#ff4d2e');
  grad.addColorStop(1, frac > 0.3 ? '#2fbf3a' : '#c41e00');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - barW, y, barW, 16);
  else ctx.fillRect(x, y, barW, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(label, flip ? x + w : x, y + 32);
  // Meter bar.
  ctx.fillStyle = '#1c0a10';
  ctx.fillRect(x, y + 36, w, 8);
  ctx.fillStyle = '#38b6ff';
  const mW = w * (f.meter / 100);
  if (flip) ctx.fillRect(x + w - mW, y + 36, mW, 8);
  else ctx.fillRect(x, y + 36, mW, 8);
}

export function drawHud(ctx, match) {
  const { p1, p2 } = match;
  drawHealthBar(ctx, p1, 60, 26, 480, false, 'P1  KAZE — Swift Wind');
  drawHealthBar(ctx, p2, 740, 26, 480, true, 'ROKKA — Heavy Stone  P2');
  // Timer.
  ctx.fillStyle = COLORS.uiPanel;
  ctx.beginPath();
  ctx.arc(640, 52, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(match.timer))), 640, 62);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(560 - i * 26, 52, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(720 + i * 26, 52, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText(`ROUND ${match.round}  •  FIRST TO ${ARENA.roundsToWin}`, 640, 108);
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    ctx.globalAlpha = Math.max(0, s.life / 20);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

export function drawProjectiles(ctx, projectiles) {
  for (const p of projectiles) {
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const fl of floaters) {
    ctx.globalAlpha = Math.min(1, fl.life / 18);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y - (36 - fl.life));
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,4,6,0.55)';
  ctx.fillRect(0, 250, ARENA.width, 150);
  ctx.fillStyle = color;
  ctx.font = 'bold 96px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 340);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(sub, 640, 382);
  }
  ctx.restore();
}

export function drawControlsHint(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('P1: WASD move  •  F light  •  G heavy  •  H special (50 meter)  •  hold back to block  •  double-tap A/D to dash', 640, 688);
  ctx.fillText('P2: ARROWS move  •  K light  •  L heavy  •  ; special  •  T toggles P2 AI  •  Enter starts  •  R restarts', 640, 710);
}
