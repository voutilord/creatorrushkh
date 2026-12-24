// ============================================================
// Sakada Studio Rush — Local Top-5 Leaderboard & Creator Tag
// ============================================================

import { calculateRank } from './config.js';

const STORAGE_KEY_LB = 'sakada_studio_rush_top5_v2';
const STORAGE_KEY_TAG = 'sakada_studio_rush_tag_v2';

export function getSavedPlayerTag() {
  try {
    const val = localStorage.getItem(STORAGE_KEY_TAG);
    return val && val.trim() ? val.trim().slice(0, 12).toUpperCase() : 'SAKADA';
  } catch {
    return 'SAKADA';
  }
}

export function savePlayerTag(tag) {
  const clean = (tag || 'SAKADA').trim().slice(0, 12).toUpperCase() || 'SAKADA';
  try {
    localStorage.setItem(STORAGE_KEY_TAG, clean);
  } catch {}
  return clean;
}

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LB);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordRun(summary, playerTag) {
  const rank = calculateRank(summary);
  const scoreValue =
    summary.followers +
    summary.cash * 35 +
    summary.delivered * 2500;

  const entry = {
    id: Date.now(),
    tag: savePlayerTag(playerTag),
    cash: summary.cash,
    followers: summary.followers,
    delivered: summary.delivered,
    maxCombo: summary.maxCombo,
    rank: rank.grade,
    rankCss: rank.css,
    milestoneHit: summary.milestoneHit,
    scoreValue,
    date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  };

  const list = loadLeaderboard();
  const prevTop = list.length > 0 ? list[0].scoreValue : -1;

  list.push(entry);
  list.sort((a, b) => b.scoreValue - a.scoreValue);
  const top5 = list.slice(0, 5);

  try {
    localStorage.setItem(STORAGE_KEY_LB, JSON.stringify(top5));
  } catch {}

  const isNewRecord = entry.scoreValue > prevTop;
  return { entry, top5, isNewRecord, rank };
}
