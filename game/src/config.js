// Ember Clash configuration: arena, timing, balance and fighter definitions.
// One job: every tunable number lives here so balance can be read at a glance.
export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 600,
  leftWall: 70,
  rightWall: 1210,
  gravity: 0.85,
  roundTime: 60,
  roundsToWin: 2,
};

export const FIGHTER_DEFS = {
  kaze: {
    id: 'kaze',
    name: 'KAZE',
    title: 'Swift Wind',
    color: '#2fd8c8',
    dark: '#0e7d74',
    accent: '#b8fff4',
    speed: 5.4,
    jump: -15.5,
    hp: 100,
    weight: 1.0,
    // Slim, tall silhouette: headband tails flutter.
    height: 148,
    width: 46,
    crouchHeight: 96,
  },
  rokka: {
    id: 'rokka',
    name: 'ROKKA',
    title: 'Heavy Stone',
    color: '#ff7a2f',
    dark: '#8a2f0e',
    accent: '#ffd9a8',
    speed: 3.6,
    jump: -13.5,
    hp: 100,
    weight: 0.7,
    // Broad, short silhouette: stone shoulders, wide stance.
    height: 132,
    width: 72,
    crouchHeight: 92,
  },
};

// Moves: distinct reach (range), speed (startup) and recovery per move.
// damage / chip / meterGain / knockback are tuned per fighter weight below.
export const MOVE_DEFS = {
  light: {
    name: 'Ember Jab',
    range: 78,
    damage: 5,
    chip: 1,
    startup: 5,
    active: 3,
    recovery: 9,
    hitstun: 11,
    blockstun: 7,
    knockback: 2.5,
    meter: 8,
    height: 96,
  },
  heavy: {
    name: 'Stone Roundhouse',
    range: 118,
    damage: 11,
    chip: 2,
    startup: 13,
    active: 4,
    recovery: 19,
    hitstun: 17,
    blockstun: 11,
    knockback: 6.5,
    meter: 14,
    height: 88,
  },
  special: {
    name: 'Ember Wave',
    range: 190,
    damage: 16,
    chip: 3,
    startup: 17,
    active: 5,
    recovery: 26,
    hitstun: 22,
    blockstun: 14,
    knockback: 9,
    meterCost: 50,
    meter: 0,
    height: 110,
    projectile: true,
    projectileSpeed: 11,
  },
};

export const COLORS = {
  skyTop: '#2b0f2e',
  skyMid: '#7a2438',
  skyLow: '#e2603a',
  sun: '#ffb347',
  ground: '#3a1c22',
  groundTop: '#6b2f2a',
  pillar: '#4a2430',
  ember: '#ff9a3d',
  uiPanel: 'rgba(10,6,10,0.72)',
  p1: '#2fd8c8',
  p2: '#ff7a2f',
};
