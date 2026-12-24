// ============================================================
// Sakada Studio Rush — Game Configuration & World Layout (9:16)
// ============================================================

export const WORLD_W = 540;
export const WORLD_H = 780;

export const FOLLOWER_GOAL = 100000;
export const SHIFT_DURATION = 120; // 2 minutes of high-energy creator hustle

export const DASH_DURATION = 4.2;
export const DASH_COOLDOWN = 13.0;
export const DASH_SPEED_MULT = 1.62;
export const DASH_WORK_MULT = 1.38;

// Drop-to-render multitasking: station renders automatically, standing by boosts speed!
export const HANDS_ON_TURBO_MULT = 1.55;

export const ORDER_TYPES = {
  short: {
    id: 'short',
    label: 'Short Video',
    shortLabel: 'Short',
    icon: '🎬',
    steps: ['film'],
    baseCash: 105,
    baseFollowers: 2600,
    patience: 25,
    color: '#fbbf24',
    vip: false
  },
  sponsored: {
    id: 'sponsored',
    label: 'Sponsored Post',
    shortLabel: 'Sponsor',
    icon: '🤝',
    steps: ['film', 'edit'],
    baseCash: 205,
    baseFollowers: 5600,
    patience: 34,
    color: '#22d3ee',
    vip: false
  },
  review: {
    id: 'review',
    label: 'Full Review + Boost',
    shortLabel: 'Review+',
    icon: '🚀',
    steps: ['film', 'edit', 'boost'],
    baseCash: 340,
    baseFollowers: 10500,
    patience: 44,
    color: '#e879f9',
    vip: false
  },
  vip: {
    id: 'vip',
    label: 'VIP Brand Deal',
    shortLabel: 'VIP Deal',
    icon: '👑',
    steps: ['film', 'edit', 'boost'],
    baseCash: 520,
    baseFollowers: 16500,
    patience: 38,
    color: '#fde047',
    vip: true
  }
};

export const UPGRADES_CONFIG = {
  camera: {
    label: 'Camera',
    levels: [
      { name: 'Osmo Pocket', cost: 0, speed: 2.1 },
      { name: 'Osmo Pro Rig', cost: 120, speed: 1.45 },
      { name: 'Sony FX3', cost: 260, speed: 0.95 },
      { name: 'Cinema Rig', cost: 480, speed: 0.58 }
    ]
  },
  macbook: {
    label: 'MacBook',
    levels: [
      { name: 'MacBook M1', cost: 0, speed: 3.1 },
      { name: 'M2 Pro', cost: 150, speed: 2.15 },
      { name: 'Mac Studio', cost: 320, speed: 1.4 },
      { name: 'M4 Ultra', cost: 560, speed: 0.85 }
    ]
  },
  ads: {
    label: 'Ads',
    levels: [
      { name: 'Manual Ads', cost: 0, speed: 3.2, bonusMult: 1.0 },
      { name: 'Smart Boost', cost: 200, speed: 2.2, bonusMult: 1.25 },
      { name: 'Lookalike AI', cost: 400, speed: 1.45, bonusMult: 1.55 },
      { name: 'AI Auto-Ads', cost: 650, speed: 0.85, bonusMult: 1.9 }
    ]
  },
  editor: {
    label: 'AI Bot',
    levels: [
      { name: 'Hire AI Bot', cost: 0, botSpeed: 0, workMult: 1 },
      { name: 'AI Editor v1', cost: 320, botSpeed: 235, workMult: 1.0 },
      { name: 'AI Agent Pro', cost: 580, botSpeed: 335, workMult: 1.45 }
    ]
  },
  speed: {
    label: 'Speed',
    levels: [
      { name: 'Sneakers', cost: 0, moveSpeed: 260 },
      { name: 'Pro Runners', cost: 100, moveSpeed: 318 },
      { name: 'Studio Skates', cost: 240, moveSpeed: 382 },
      { name: 'Cyber Boost', cost: 420, moveSpeed: 450 }
    ]
  }
};

// 3 Client Inbox Slots across the top counter
export const CLIENT_SLOTS = [
  { index: 0, x: 108, y: 152, standX: 108, standY: 238 },
  { index: 1, x: 270, y: 152, standX: 270, standY: 238 },
  { index: 2, x: 432, y: 152, standX: 432, standY: 238 }
];

// Portrait Studio Stations (clean touch targets + breathing room at bottom for Dash FAB)
export const STATIONS = {
  inbox: {
    id: 'inbox',
    name: 'Client Inbox',
    x: 270,
    y: 152,
    w: 472,
    h: 112,
    color: '#34d399',
    accent: '#064e3b'
  },
  camera: {
    id: 'camera',
    name: 'Camera Bay',
    step: 'film',
    autoProcess: false, // Hands-on filming!
    x: 118,
    y: 386,
    w: 156,
    h: 126,
    standX: 222,
    standY: 386,
    color: '#fbbf24',
    accent: '#78350f'
  },
  macbook: {
    id: 'macbook',
    name: 'MacBook Desk',
    step: 'edit',
    autoProcess: true, // Drop-to-render multitasking!
    x: 422,
    y: 386,
    w: 156,
    h: 126,
    standX: 318,
    standY: 386,
    color: '#22d3ee',
    accent: '#164e63'
  },
  ads: {
    id: 'ads',
    name: 'Ads Console',
    step: 'boost',
    autoProcess: true, // Drop-to-boost multitasking!
    x: 146,
    y: 590,
    w: 192,
    h: 116,
    standX: 146,
    standY: 504,
    color: '#e879f9',
    accent: '#581c87'
  },
  coffee: {
    id: 'coffee',
    name: 'Espresso Bar',
    step: null,
    autoProcess: false,
    x: 398,
    y: 590,
    w: 156,
    h: 116,
    standX: 398,
    standY: 504,
    color: '#38bdf8',
    accent: '#0c4a6e'
  }
};

export const TROLL_COMMENTS = [
  'Mid edit 💀',
  'Fake specs!!',
  'Ratio 🤡',
  'Who asked??',
  'Lagging bro',
  'Overrated 👎',
  'Scripted!!'
];

export const CLIENT_PALETTES = [
  { skin: '#f5c7a9', hair: '#1e1b4b', shirt: '#6366f1', brand: 'TECH' },
  { skin: '#e8b490', hair: '#7c2d12', shirt: '#ec4899', brand: 'AUDIO' },
  { skin: '#fcd5b5', hair: '#0f172a', shirt: '#14b8a6', brand: 'APP' },
  { skin: '#d89b72', hair: '#292524', shirt: '#f97316', brand: 'GEAR' },
  { skin: '#f3c6a5', hair: '#4c1d95', shirt: '#8b5cf6', brand: 'AI' },
  { skin: '#c98a5b', hair: '#18181b', shirt: '#06b6d4', brand: 'CLOUD' }
];

export function formatFollowers(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(Math.floor(n));
}

export function calculateRank(run) {
  const score =
    run.followers * 0.015 +
    run.cash * 0.65 +
    run.delivered * 55 +
    run.hearts * 120 +
    (run.followers >= FOLLOWER_GOAL ? 450 : 0);

  if (run.followers >= FOLLOWER_GOAL && score >= 3600) {
    return { grade: 'S+', css: 'rank-splus', title: 'Viral Legend', color: '#fde047' };
  }
  if (score >= 2500 || run.followers >= FOLLOWER_GOAL) {
    return { grade: 'S', css: 'rank-s', title: 'Pro Creator', color: '#fbbf24' };
  }
  if (score >= 1650) {
    return { grade: 'A', css: 'rank-a', title: 'Rising Star', color: '#34d399' };
  }
  if (score >= 950) {
    return { grade: 'B', css: 'rank-b', title: 'Studio Hustler', color: '#a78bfa' };
  }
  return { grade: 'C', css: 'rank-c', title: 'Rookie Vlogger', color: '#94a3b8' };
}
