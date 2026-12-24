// ============================================================
// Sakada Studio Rush — 9:16 PNG Story Card Generator (1080x1920)
// Ready for Instagram Stories, TikTok, Reels & Messenger flex!
// ============================================================

import { UPGRADES_CONFIG, FOLLOWER_GOAL, formatFollowers, calculateRank } from './config.js';
import { roundedRect, drawSakadaCharacter } from './renderer.js';

export function renderStoryCardDataUrl(summary, playerTag = 'SAKADA') {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const rank = calculateRank(summary);

  // 1. Deep Neon Studio Gradient Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#140d29');
  bg.addColorStop(0.5, '#1d143d');
  bg.addColorStop(1, '#090714');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Decorative studio RGB glow orbs
  const drawGlow = (gx, gy, r, rgba) => {
    const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, r);
    g.addColorStop(0, rgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  };
  drawGlow(180, 340, 420, 'rgba(34, 211, 238, 0.25)');
  drawGlow(900, 620, 440, 'rgba(232, 121, 249, 0.24)');
  drawGlow(540, 1520, 460, 'rgba(251, 191, 36, 0.16)');

  // Subtle vertical neon studio strips
  ctx.fillStyle = '#22d3ee';
  roundedRect(ctx, 44, 180, 12, 1560, 6);
  ctx.fill();
  ctx.fillStyle = '#e879f9';
  roundedRect(ctx, W - 56, 180, 12, 1560, 6);
  ctx.fill();

  // 2. Top Brand Header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Pill badge
  roundedRect(ctx, W / 2 - 250, 120, 500, 58, 29);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#67e8f9';
  ctx.font = '700 28px "Space Grotesk", Fredoka, sans-serif';
  ctx.fillText('SOLO CREATOR ARCADE', W / 2, 149);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px Fredoka, sans-serif';
  ctx.fillText('SAKADA', W / 2, 255);

  const titleGrad = ctx.createLinearGradient(240, 300, 840, 370);
  titleGrad.addColorStop(0, '#fbbf24');
  titleGrad.addColorStop(0.5, '#e879f9');
  titleGrad.addColorStop(1, '#22d3ee');
  ctx.fillStyle = titleGrad;
  ctx.font = '700 86px Fredoka, sans-serif';
  ctx.fillText('STUDIO RUSH', W / 2, 342);

  // 3. Center Hero Card (Sakada Portrait + Giant Rank Stamp)
  roundedRect(ctx, 96, 430, W - 192, 430, 44);
  ctx.fillStyle = 'rgba(18, 14, 36, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Illustrated Sakada Character (left of hero card)
  ctx.save();
  ctx.fillStyle = 'rgba(34, 211, 238, 0.12)';
  ctx.beginPath();
  ctx.arc(315, 635, 136, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 5;
  ctx.stroke();

  drawSakadaCharacter(ctx, 315, 650, {
    scale: 3.7,
    bob: 0,
    facing: 1,
    dashing: summary.milestoneHit || rank.grade === 'S+' || rank.grade === 'S',
    speedLvl: summary.upgrades.speed,
    time: 0.4,
    showName: false
  });
  ctx.restore();

  // Creator Tag & Rank Stamp (right of hero card)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('CREATOR', 505, 518);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 52px "Space Grotesk", Fredoka, sans-serif';
  ctx.fillText(`@${playerTag}`, 505, 574);

  // Rank Badge Box
  roundedRect(ctx, 505, 625, 180, 155, 34);
  const rankGrad = ctx.createLinearGradient(505, 625, 685, 780);
  if (rank.grade === 'S+') {
    rankGrad.addColorStop(0, '#fde047');
    rankGrad.addColorStop(0.5, '#f472b6');
    rankGrad.addColorStop(1, '#38bdf8');
  } else if (rank.grade === 'S') {
    rankGrad.addColorStop(0, '#fbbf24');
    rankGrad.addColorStop(1, '#f97316');
  } else if (rank.grade === 'A') {
    rankGrad.addColorStop(0, '#34d399');
    rankGrad.addColorStop(1, '#22d3ee');
  } else {
    rankGrad.addColorStop(0, '#818cf8');
    rankGrad.addColorStop(1, '#c084fc');
  }
  ctx.fillStyle = rankGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#09111f';
  ctx.font = '700 94px "Space Grotesk", sans-serif';
  ctx.fillText(rank.grade, 595, 706);

  ctx.textAlign = 'left';
  ctx.fillStyle = rank.color;
  ctx.font = '700 34px Fredoka, sans-serif';
  ctx.fillText(rank.title.toUpperCase(), 710, 688);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 26px Fredoka, sans-serif';
  ctx.fillText(`Shift: ${summary.hearts}/3 ❤️`, 710, 738);

  // 4. 100K Milestone Ribbon (if achieved)
  let statTopY = 910;
  if (summary.followers >= FOLLOWER_GOAL) {
    roundedRect(ctx, 130, 895, W - 260, 78, 39);
    const ribGrad = ctx.createLinearGradient(130, 895, W - 130, 895);
    ribGrad.addColorStop(0, '#f59e0b');
    ribGrad.addColorStop(0.5, '#fde047');
    ribGrad.addColorStop(1, '#34d399');
    ctx.fillStyle = ribGrad;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#09111f';
    ctx.font = '700 34px Fredoka, sans-serif';
    ctx.fillText('🏆 100K PLAY BUTTON UNLOCKED! 🏆', W / 2, 935);
    statTopY = 1015;
  }

  // 5. 2x2 Big Stats Grid
  const drawStatTile = (x, y, w, h, label, value, accent) => {
    roundedRect(ctx, x, y, w, h, 34);
    ctx.fillStyle = 'rgba(16, 12, 32, 0.92)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '700 26px "Space Grotesk", sans-serif';
    ctx.fillText(label, x + w / 2, y + 58);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 72px "Space Grotesk", Fredoka, sans-serif';
    ctx.fillText(value, x + w / 2, y + 136);
  };

  const boxW = 424;
  const boxH = 200;
  const gap = 40;
  const leftX = 96;
  const rightX = leftX + boxW + gap;

  drawStatTile(leftX, statTopY, boxW, boxH, 'FOLLOWERS GAINED', formatFollowers(summary.followers), '#22d3ee');
  drawStatTile(rightX, statTopY, boxW, boxH, 'CASH EARNED', `$${summary.cash}`, '#34d399');
  drawStatTile(leftX, statTopY + boxH + gap, boxW, boxH, 'VIDEOS SHIPPED', String(summary.delivered), '#fbbf24');
  drawStatTile(rightX, statTopY + boxH + gap, boxW, boxH, 'MAX COMBO', `x${summary.maxCombo}`, '#e879f9');

  // 6. Studio Gear Loadout Box
  const gearY = statTopY + boxH * 2 + gap * 2 + 12;
  roundedRect(ctx, 96, gearY, W - 192, 165, 32);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const camName = UPGRADES_CONFIG.camera.levels[summary.upgrades.camera].name;
  const macName = UPGRADES_CONFIG.macbook.levels[summary.upgrades.macbook].name;
  const adsName = UPGRADES_CONFIG.ads.levels[summary.upgrades.ads].name;
  const botTxt = summary.upgrades.editor > 0 ? ` • 🤖 ${UPGRADES_CONFIG.editor.levels[summary.upgrades.editor].name}` : '';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 24px "Space Grotesk", sans-serif';
  ctx.fillText('FINAL STUDIO SETUP', W / 2, gearY + 46);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px Fredoka, sans-serif';
  ctx.fillText(`🎥 ${camName}  •  💻 ${macName}`, W / 2, gearY + 96);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px Fredoka, sans-serif';
  ctx.fillText(`📈 ${adsName}${botTxt}`, W / 2, gearY + 136);

  // 7. Bottom Viral Call-To-Action
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 34px Fredoka, sans-serif';
  ctx.fillText('Can you beat my 2-min studio run?', W / 2, H - 150);

  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 30px "Space Grotesk", sans-serif';
  ctx.fillText('#SakadaStudioRush', W / 2, H - 94);

  return canvas.toDataURL('image/png');
}

export function downloadStoryCard(dataUrl, playerTag = 'SAKADA') {
  const link = document.createElement('a');
  link.download = `sakada-studio-rush-${playerTag.toLowerCase()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function shareStoryCard(dataUrl, summary, playerTag = 'SAKADA') {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], `sakada-studio-rush-${playerTag.toLowerCase()}.png`, {
      type: 'image/png'
    });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      const rank = calculateRank(summary);
      await navigator.share({
        title: 'Sakada Studio Rush',
        text: `I hit Rank ${rank.grade} (${formatFollowers(summary.followers)} followers, $${summary.cash}) in Sakada Studio Rush! Can you beat my run?`,
        files: [file]
      });
      return true;
    }
  } catch (err) {
    // User cancelled share or browser unsupported -> fallback quietly
    if (err && err.name === 'AbortError') return true;
  }

  downloadStoryCard(dataUrl, playerTag);
  return false;
}
