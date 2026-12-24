// ============================================================
// Sakada Studio Rush — Main UI & Lifecycle Controller
// ============================================================

import {
  FOLLOWER_GOAL,
  DASH_COOLDOWN,
  DASH_DURATION,
  UPGRADES_CONFIG,
  formatFollowers
} from './config.js';
import { AudioFX } from './audio.js';
import { StudioGame } from './game.js';
import { StudioRenderer } from './renderer.js';
import {
  getSavedPlayerTag,
  savePlayerTag,
  loadLeaderboard,
  recordRun
} from './leaderboard.js';
import {
  renderStoryCardDataUrl,
  downloadStoryCard,
  shareStoryCard
} from './sharecard.js';

const canvas = document.getElementById('game-canvas');
const stage = document.getElementById('canvas-stage');

// DOM refs
const els = {
  cash: document.getElementById('hud-cash'),
  followersText: document.getElementById('hud-followers-text'),
  followersBar: document.getElementById('hud-followers-bar'),
  timer: document.getElementById('hud-timer'),
  timerPill: document.querySelector('.timer-pill'),
  hearts: document.getElementById('hud-hearts'),
  comboWrap: document.getElementById('hud-combo-wrap'),
  combo: document.getElementById('hud-combo'),
  btnBgm: document.getElementById('btn-bgm'),
  btnSfx: document.getElementById('btn-sfx'),
  btnPause: document.getElementById('btn-pause'),
  btnDash: document.getElementById('btn-dash'),
  dashRingFill: document.getElementById('dash-ring-fill'),
  dashLabel: document.getElementById('dash-label'),
  eventBanner: document.getElementById('event-banner'),
  eventIcon: document.getElementById('event-banner-icon'),
  eventTitle: document.getElementById('event-banner-title'),
  eventSub: document.getElementById('event-banner-sub'),
  eventTimer: document.getElementById('event-banner-timer'),
  startScreen: document.getElementById('start-screen'),
  pauseScreen: document.getElementById('pause-screen'),
  lbScreen: document.getElementById('leaderboard-screen'),
  lbList: document.getElementById('leaderboard-list'),
  goScreen: document.getElementById('gameover-screen'),
  sharePreviewScreen: document.getElementById('share-preview-screen'),
  shareCardImg: document.getElementById('share-card-img'),
  playerTagInput: document.getElementById('player-tag-input'),
  startBestPill: document.getElementById('start-best-pill'),
  goBadge: document.getElementById('go-badge'),
  goTitle: document.getElementById('go-title'),
  goRankBadge: document.getElementById('go-rank-badge'),
  goMilestone: document.getElementById('go-milestone-pill'),
  goCash: document.getElementById('go-cash'),
  goFollowers: document.getElementById('go-followers'),
  goDelivered: document.getElementById('go-delivered'),
  goCombo: document.getElementById('go-combo'),
  goGearLine: document.getElementById('go-gear-line'),
  goNewRecord: document.getElementById('go-new-record')
};

let lastSummary = null;
let lastShareDataUrl = null;
let lbReturnTo = 'start';

const renderer = new StudioRenderer(canvas, stage);
const game = new StudioGame({
  onGameOver: handleGameOver
});

// Initialize saved creator tag
els.playerTagInput.value = getSavedPlayerTag();
els.playerTagInput.addEventListener('change', () => {
  els.playerTagInput.value = savePlayerTag(els.playerTagInput.value);
});

function refreshStartBestPill() {
  const lb = loadLeaderboard();
  if (lb.length > 0) {
    const top = lb[0];
    els.startBestPill.textContent = `🏆 Best: $${top.cash} • ${formatFollowers(top.followers)} Followers (Rank ${top.rank})`;
    els.startBestPill.classList.remove('hidden');
  } else {
    els.startBestPill.classList.add('hidden');
  }
}

function renderLeaderboardModal() {
  const lb = loadLeaderboard();
  if (lb.length === 0) {
    els.lbList.innerHTML = `<div class="lb-empty">No studio shifts completed yet.<br/>Play a shift to set your first record!</div>`;
    return;
  }

  els.lbList.innerHTML = lb
    .map(
      (item, idx) => `
      <div class="lb-item ${idx === 0 ? 'top1' : ''}">
        <div class="lb-pos">#${idx + 1}</div>
        <div class="lb-info">
          <div class="lb-name">@${escapeHtml(item.tag)} ${item.milestoneHit ? '🏆' : ''}</div>
          <div class="lb-meta">$${item.cash} • ${formatFollowers(item.followers)} followers • ${item.delivered} vids</div>
        </div>
        <div class="lb-rank-chip ${item.rankCss || 'rank-c'}">${escapeHtml(item.rank)}</div>
      </div>`
    )
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function handleGameOver(summary) {
  lastSummary = summary;
  const tag = savePlayerTag(els.playerTagInput.value);
  const { isNewRecord, rank } = recordRun(summary, tag);

  els.goBadge.textContent = summary.badge;
  els.goTitle.textContent = summary.title;
  els.goRankBadge.textContent = rank.grade;
  els.goRankBadge.className = `rank-stamp ${rank.css}`;

  els.goCash.textContent = `$${summary.cash}`;
  els.goFollowers.textContent = formatFollowers(summary.followers);
  els.goDelivered.textContent = String(summary.delivered);
  els.goCombo.textContent = `x${summary.maxCombo}`;

  els.goMilestone.classList.toggle('hidden', !summary.milestoneHit);
  els.goNewRecord.classList.toggle('hidden', !isNewRecord);

  const cam = UPGRADES_CONFIG.camera.levels[summary.upgrades.camera].name;
  const mac = UPGRADES_CONFIG.macbook.levels[summary.upgrades.macbook].name;
  const ads = UPGRADES_CONFIG.ads.levels[summary.upgrades.ads].name;
  const bot = summary.upgrades.editor > 0 ? ` • 🤖 ${UPGRADES_CONFIG.editor.levels[summary.upgrades.editor].name}` : '';
  els.goGearLine.textContent = `🎥 ${cam} • 💻 ${mac} • 📈 ${ads}${bot}`;

  // Pre-generate 9:16 PNG Share Card for instant 1-tap preview/share
  lastShareDataUrl = renderStoryCardDataUrl(summary, tag);

  refreshStartBestPill();
  updateHUD();
  els.goScreen.classList.remove('hidden');
}

function startShift() {
  AudioFX.init();
  savePlayerTag(els.playerTagInput.value);
  els.startScreen.classList.add('hidden');
  els.pauseScreen.classList.add('hidden');
  els.goScreen.classList.add('hidden');
  els.lbScreen.classList.add('hidden');
  els.sharePreviewScreen.classList.add('hidden');
  AudioFX.upgrade();
  game.startNewShift();
  updateHUD();
}

// ============================================================
// HUD & DOCK SYNC
// ============================================================
const DASH_CIRCUMFERENCE = 2 * Math.PI * 28; // 175.93

function updateHUD() {
  const s = game.state;

  els.cash.textContent = `$${s.cash}`;
  els.followersText.textContent = `${formatFollowers(s.followers)} / 100K`;
  const pct = Math.min(100, (s.followers / FOLLOWER_GOAL) * 100);
  els.followersBar.style.width = `${pct}%`;

  const mins = Math.floor(Math.max(0, s.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, s.timeLeft) % 60);
  els.timer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  els.timerPill.classList.toggle('urgent', s.running && s.timeLeft <= 20);

  // Combo
  els.combo.textContent = `x${Math.max(1, s.combo)}`;
  els.comboWrap.classList.toggle('hot', s.combo >= 2);

  // Hearts
  let heartsHtml = '';
  for (let i = 0; i < 3; i++) {
    heartsHtml += `<span class="${i < s.hearts ? '' : 'heart-lost'}">❤️</span>`;
  }
  els.hearts.innerHTML = heartsHtml;

  // Coffee Dash FAB Ring
  const showDash = s.running && !s.gameOver;
  els.btnDash.classList.toggle('hidden', !showDash);
  if (showDash) {
    if (s.dashTimer > 0) {
      els.btnDash.className = 'dash-fab active';
      els.dashLabel.textContent = `${Math.ceil(s.dashTimer)}s`;
      const frac = s.dashTimer / DASH_DURATION;
      els.dashRingFill.style.strokeDashoffset = String(DASH_CIRCUMFERENCE * (1 - frac));
    } else if (s.dashCooldown > 0) {
      els.btnDash.className = 'dash-fab cooldown';
      els.dashLabel.textContent = `${Math.ceil(s.dashCooldown)}s`;
      const frac = 1 - s.dashCooldown / DASH_COOLDOWN;
      els.dashRingFill.style.strokeDashoffset = String(DASH_CIRCUMFERENCE * (1 - frac));
    } else {
      els.btnDash.className = 'dash-fab ready';
      els.dashLabel.textContent = 'DASH';
      els.dashRingFill.style.strokeDashoffset = '0';
    }
  }

  // Chaos Event Banner
  const banner = s.running ? game.events.getActiveBanner() : null;
  if (banner) {
    els.eventBanner.className = `event-banner ${banner.type}`;
    els.eventIcon.textContent = banner.icon;
    els.eventTitle.textContent = banner.title;
    els.eventSub.textContent = banner.sub;
    els.eventTimer.textContent = banner.timerText;
    els.eventTimer.classList.toggle('hidden', !banner.timerText);
  } else {
    els.eventBanner.classList.add('hidden');
  }

  // Bottom Upgrade Dock
  const upgKeys = ['camera', 'macbook', 'ads', 'editor', 'speed'];
  upgKeys.forEach((k) => {
    const levels = UPGRADES_CONFIG[k].levels;
    const lvl = s.upgrades[k];
    const btn = document.querySelector(`[data-upgrade="${k}"]`);
    const lvlEl = document.getElementById(`upg-${k}-lvl`);
    const nameEl = document.getElementById(`upg-${k}-name`);
    const costEl = document.getElementById(`upg-${k}-cost`);

    lvlEl.textContent = k === 'editor' ? `${lvl}/${levels.length - 1}` : `Lv.${lvl + 1}`;
    nameEl.textContent = levels[lvl].name;

    if (lvl >= levels.length - 1) {
      costEl.textContent = 'MAX';
      btn.disabled = true;
      btn.classList.remove('affordable');
    } else {
      const nextCost = levels[lvl + 1].cost;
      costEl.textContent = `$${nextCost}`;
      const canBuy = s.running && !s.paused && s.cash >= nextCost;
      btn.disabled = !canBuy;
      btn.classList.toggle('affordable', canBuy);
    }
  });
}

// ============================================================
// INPUT & BUTTON LISTENERS
// ============================================================
canvas.addEventListener('pointerdown', (e) => {
  const pos = renderer.screenToWorld(e.clientX, e.clientY);
  game.handleTap(pos.x, pos.y);
});

window.addEventListener('keydown', (e) => {
  // Don't hijack typing inside creator tag input
  if (document.activeElement === els.playerTagInput) return;

  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
    e.preventDefault();
  }

  if (key === ' ' || key === 'shift') {
    game.triggerCoffeeDash();
    return;
  }

  if (key === 'p' || key === 'escape') {
    if (game.state.running && !game.state.gameOver) {
      const paused = game.togglePause();
      els.pauseScreen.classList.toggle('hidden', !paused);
    }
    return;
  }

  // Number keys 1-5 buy upgrades rapidly on desktop!
  const upgHotkeys = { '1': 'camera', '2': 'macbook', '3': 'ads', '4': 'editor', '5': 'speed' };
  if (upgHotkeys[key]) {
    game.buyUpgrade(upgHotkeys[key]);
    updateHUD();
    return;
  }

  game.keys[key] = true;
});

window.addEventListener('keyup', (e) => {
  game.keys[e.key.toLowerCase()] = false;
});

window.addEventListener('resize', () => renderer.resize());

// Upgrade Dock clicks
document.querySelectorAll('.upg-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (game.buyUpgrade(btn.dataset.upgrade)) {
      updateHUD();
    }
  });
});

// Coffee Dash FAB
els.btnDash.addEventListener('click', (e) => {
  e.stopPropagation();
  AudioFX.init();
  game.triggerCoffeeDash();
});

// Audio & Pause buttons
els.btnBgm.addEventListener('click', () => {
  AudioFX.init();
  const on = AudioFX.toggleBgm();
  els.btnBgm.classList.toggle('muted', !on);
});

els.btnSfx.addEventListener('click', () => {
  AudioFX.init();
  const on = AudioFX.toggleSfx();
  els.btnSfx.textContent = on ? '🔊' : '🔇';
  els.btnSfx.classList.toggle('muted', !on);
});

els.btnPause.addEventListener('click', () => {
  if (!game.state.running || game.state.gameOver) return;
  const paused = game.togglePause();
  els.pauseScreen.classList.toggle('hidden', !paused);
});

// Modal Navigation
document.getElementById('btn-play').addEventListener('click', startShift);
document.getElementById('btn-restart').addEventListener('click', startShift);
document.getElementById('btn-restart-from-pause').addEventListener('click', startShift);

document.getElementById('btn-resume').addEventListener('click', () => {
  game.togglePause();
  els.pauseScreen.classList.add('hidden');
});

document.getElementById('btn-quit-to-title').addEventListener('click', () => {
  game.stopToTitle();
  els.pauseScreen.classList.add('hidden');
  els.startScreen.classList.remove('hidden');
  refreshStartBestPill();
  updateHUD();
});

// Leaderboard navigation
document.getElementById('btn-open-lb').addEventListener('click', () => {
  lbReturnTo = 'start';
  renderLeaderboardModal();
  els.startScreen.classList.add('hidden');
  els.lbScreen.classList.remove('hidden');
});

document.getElementById('btn-go-lb').addEventListener('click', () => {
  lbReturnTo = 'gameover';
  renderLeaderboardModal();
  els.goScreen.classList.add('hidden');
  els.lbScreen.classList.remove('hidden');
});

document.getElementById('btn-close-lb').addEventListener('click', () => {
  els.lbScreen.classList.add('hidden');
  if (lbReturnTo === 'gameover') {
    els.goScreen.classList.remove('hidden');
  } else {
    els.startScreen.classList.remove('hidden');
  }
});

// 9:16 Shareable Story Card actions
document.getElementById('btn-share-card').addEventListener('click', () => {
  if (!lastSummary) return;
  const tag = getSavedPlayerTag();
  if (!lastShareDataUrl) {
    lastShareDataUrl = renderStoryCardDataUrl(lastSummary, tag);
  }
  els.shareCardImg.src = lastShareDataUrl;
  els.goScreen.classList.add('hidden');
  els.sharePreviewScreen.classList.remove('hidden');
});

document.getElementById('btn-download-card').addEventListener('click', () => {
  if (!lastSummary) return;
  const tag = getSavedPlayerTag();
  if (!lastShareDataUrl) {
    lastShareDataUrl = renderStoryCardDataUrl(lastSummary, tag);
  }
  downloadStoryCard(lastShareDataUrl, tag);
});

document.getElementById('btn-native-share').addEventListener('click', () => {
  if (!lastSummary || !lastShareDataUrl) return;
  shareStoryCard(lastShareDataUrl, lastSummary, getSavedPlayerTag());
});

document.getElementById('btn-preview-download').addEventListener('click', () => {
  if (!lastShareDataUrl) return;
  downloadStoryCard(lastShareDataUrl, getSavedPlayerTag());
});

document.getElementById('btn-close-preview').addEventListener('click', () => {
  els.sharePreviewScreen.classList.add('hidden');
  els.goScreen.classList.remove('hidden');
});

// ============================================================
// MAIN 60 FPS GAME LOOP
// ============================================================
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  game.update(dt);
  renderer.render(game);
  if (game.state.running) {
    updateHUD();
  }

  requestAnimationFrame(loop);
}

refreshStartBestPill();
renderer.resize();
updateHUD();
requestAnimationFrame(loop);
