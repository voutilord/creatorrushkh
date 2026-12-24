// ============================================================
// Sakada Studio Rush — Custom 2D Illustrated Canvas Renderer
// Tech-creator Sakada avatar, evolving gear stations, neon studio
// ============================================================

import {
  WORLD_W,
  WORLD_H,
  CLIENT_SLOTS,
  STATIONS,
  DASH_COOLDOWN
} from './config.js';

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// Exported so the 9:16 PNG Share Card renders the exact same illustrated Sakada!
export function drawSakadaCharacter(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    bob = 0,
    facing = 1,
    dashing = false,
    working = false,
    speedLvl = 0,
    time = 0,
    showName = true
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = dashing ? 'rgba(34, 211, 238, 0.35)' : 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  // Animated sneakers (upgrade visually with speed level!)
  const stride = Math.sin(time * (dashing ? 20 : 12)) * (Math.abs(bob) > 0.2 ? 4 : 0);
  const shoeColors = ['#e2e8f0', '#38bdf8', '#e879f9', '#fde047'];
  const shoeColor = shoeColors[Math.min(speedLvl, shoeColors.length - 1)];
  ctx.fillStyle = shoeColor;
  roundedRect(ctx, -13, 12 + stride * 0.5, 11, 8, 4);
  ctx.fill();
  roundedRect(ctx, 2, 12 - stride * 0.5, 11, 8, 4);
  ctx.fill();

  // Dark Tech-Creator Hoodie Torso
  ctx.fillStyle = '#1e1b33';
  roundedRect(ctx, -17, -2, 34, 20, 10);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = dashing ? '#22d3ee' : '#38bdf8';
  ctx.stroke();

  // Hoodie front pocket & glowing cyan drawstrings
  ctx.fillStyle = '#141125';
  roundedRect(ctx, -10, 7, 20, 8, 4);
  ctx.fill();

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-5, 9);
  ctx.moveTo(4, 0);
  ctx.lineTo(5, 9);
  ctx.stroke();

  // Over-ear Studio Headphones band (behind/over top of head)
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -14, 17, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f3c6a5';
  ctx.beginPath();
  ctx.arc(0, -13, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1e1630';
  ctx.stroke();

  // Stylized dark hair with slight creator side-sweep
  ctx.fillStyle = '#161326';
  ctx.beginPath();
  ctx.arc(0, -16, 15, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(10, -21, 3, -18);
  ctx.quadraticCurveTo(-5, -24, -14, -17);
  ctx.closePath();
  ctx.fill();

  // Studio Headphones earcups with neon cyan LED rings!
  [-15.5, 15.5].forEach((hx) => {
    ctx.fillStyle = '#1e293b';
    roundedRect(ctx, hx - 3.5, -19, 7, 13, 3.5);
    ctx.fill();
    ctx.strokeStyle = dashing ? '#fde047' : '#22d3ee';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  // Eyes (blink naturally every ~3.5s)
  const isBlink = Math.sin(time * 1.9) > 0.96 && !dashing;
  const eyeOffsetX = facing * 1.3;
  if (isBlink) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7 + eyeOffsetX, -12);
    ctx.lineTo(-3 + eyeOffsetX, -12);
    ctx.moveTo(3 + eyeOffsetX, -12);
    ctx.lineTo(7 + eyeOffsetX, -12);
    ctx.stroke();
  } else {
    ctx.fillStyle = dashing ? '#22d3ee' : '#0f172a';
    ctx.beginPath();
    ctx.arc(-5 + eyeOffsetX, -12, 2.2, 0, Math.PI * 2);
    ctx.arc(5 + eyeOffsetX, -12, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Signature Rectangular Tech Glasses with cyan screen glint!
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
  roundedRect(ctx, -11.5 + eyeOffsetX, -16, 10, 7.5, 2.2);
  ctx.fill();
  ctx.stroke();
  roundedRect(ctx, 1.5 + eyeOffsetX, -16, 10, 7.5, 2.2);
  ctx.fill();
  ctx.stroke();
  // Glasses bridge
  ctx.beginPath();
  ctx.moveTo(-1.5 + eyeOffsetX, -12.5);
  ctx.lineTo(1.5 + eyeOffsetX, -12.5);
  ctx.stroke();

  // Subtle white/cyan lens glint
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-9.5 + eyeOffsetX, -14.5);
  ctx.lineTo(-7 + eyeOffsetX, -10.5);
  ctx.moveTo(3.5 + eyeOffsetX, -14.5);
  ctx.lineTo(6 + eyeOffsetX, -10.5);
  ctx.stroke();

  // Expressive mouth (smile, hyped grin on dash, focused 'o' while working)
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (dashing) {
    ctx.fillStyle = '#ffffff';
    ctx.arc(eyeOffsetX, -5.5, 3.4, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else if (working) {
    ctx.arc(eyeOffsetX, -5, 1.8, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.arc(eyeOffsetX, -6.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Name Tag Pill
  if (showName) {
    ctx.fillStyle = 'rgba(11, 8, 22, 0.78)';
    roundedRect(ctx, -26, 22, 52, 14, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 9px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAKADA', 0, 29.5);
  }

  ctx.restore();
}

export class StudioRenderer {
  constructor(canvas, container) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.container = container;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = this.container.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scaleX = rect.width / WORLD_W;
    const scaleY = rect.height / WORLD_H;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (rect.width - WORLD_W * this.scale) / 2;
    this.offsetY = (rect.height - WORLD_H * this.scale) / 2;
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.offsetX) / this.scale,
      y: (clientY - rect.top - this.offsetY) / this.scale
    };
  }

  render(game) {
    const ctx = this.ctx;
    const rect = this.container.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // Screen Shake
    if (game.shakeTime > 0 && game.shakeMag > 0) {
      const sx = (Math.random() - 0.5) * game.shakeMag * 2;
      const sy = (Math.random() - 0.5) * game.shakeMag * 2;
      ctx.translate(sx, sy);
    }

    const t = game.state.totalTime;
    const viral = game.events.isViralActive();

    this._drawStudioRoom(ctx, t, viral);
    this._drawTapTarget(ctx, game, t);
    this._drawInboxCounter(ctx, game, t);
    this._drawClients(ctx, game, t);

    // Draw the 4 evolving studio stations
    this._drawCameraStation(ctx, game, t);
    this._drawMacBookStation(ctx, game, t);
    this._drawAdsStation(ctx, game, t);
    this._drawCoffeeStation(ctx, game, t);

    // Draw characters sorted by Y for nice 2.5D depth!
    const actors = [];
    if (game.aiBot.active) {
      actors.push({ y: game.aiBot.y, draw: () => this._drawAIBot(ctx, game, t) });
    }
    actors.push({ y: game.player.y, draw: () => this._drawPlayer(ctx, game, t) });
    actors.sort((a, b) => a.y - b.y);
    actors.forEach((a) => a.draw());

    // Troll Raid speech bubbles (always readable on top!)
    this._drawTrolls(ctx, game, t);

    // Camera shutter flash overlay
    if (game.cameraFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${game.cameraFlash * 0.28})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Particles
    game.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Floating combat/reward numbers
    game.floaters.forEach((f) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, (f.life / f.maxLife) * 1.4));
      ctx.font = `700 ${f.size}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = 'rgba(11, 8, 22, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  _drawStudioRoom(ctx, t, viral) {
    // Outer frame border
    roundedRect(ctx, 8, 8, WORLD_W - 16, WORLD_H - 16, 26);
    ctx.fillStyle = '#1b1530';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = viral ? '#e879f9' : 'rgba(34, 211, 238, 0.35)';
    ctx.stroke();

    // Clip interior
    ctx.save();
    roundedRect(ctx, 14, 14, WORLD_W - 28, WORLD_H - 28, 22);
    ctx.clip();

    // Top Studio Acoustic Back Wall
    const wallGrad = ctx.createLinearGradient(0, 14, 0, 96);
    wallGrad.addColorStop(0, '#17122b');
    wallGrad.addColorStop(1, '#261e42');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(14, 14, WORLD_W - 28, 84);

    // Acoustic foam rib strips on wall
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let x = 28; x < WORLD_W - 28; x += 22) {
      roundedRect(ctx, x, 24, 10, 58, 4);
      ctx.fill();
    }

    // Glowing Neon "SAKADA STUDIO" Sign on back wall!
    const glowColor = viral ? '#fde047' : '#22d3ee';
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = viral ? 22 : 14;
    ctx.fillStyle = viral ? '#fef08a' : '#a5f3fc';
    ctx.font = '700 22px "Space Grotesk", Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡ SAKADA STUDIO ⚡', WORLD_W / 2, 54);
    ctx.restore();

    // Subtle wall baseboard
    ctx.fillStyle = '#0f0b1d';
    ctx.fillRect(14, 92, WORLD_W - 28, 6);

    // Cozy Warm-Dark Tech Wood Floor Planks
    ctx.fillStyle = '#382a3b';
    ctx.fillRect(14, 98, WORLD_W - 28, WORLD_H - 112);

    const plankH = 38;
    for (let y = 98; y < WORLD_H - 14; y += plankH) {
      const idx = Math.floor((y - 98) / plankH);
      ctx.fillStyle = idx % 2 === 0 ? '#413044' : '#3a2b3d';
      ctx.fillRect(14, y, WORLD_W - 28, plankH - 2);
      ctx.fillStyle = 'rgba(15, 10, 26, 0.35)';
      ctx.fillRect(14, y + plankH - 2, WORLD_W - 28, 2);

      // Subtle staggered wood joints
      const offset = (idx % 2) * 70;
      ctx.fillStyle = 'rgba(15, 10, 26, 0.22)';
      for (let x = 40 + offset; x < WORLD_W - 20; x += 140) {
        ctx.fillRect(x, y, 2, plankH - 2);
      }
    }

    // Studio Center Neon Carpet Rug
    roundedRect(ctx, 184, 286, 172, 206, 24);
    ctx.fillStyle = 'rgba(18, 14, 34, 0.56)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = viral ? 'rgba(253, 224, 71, 0.65)' : 'rgba(34, 211, 238, 0.32)';
    ctx.stroke();

    // Play-button watermark on studio rug
    ctx.fillStyle = viral ? 'rgba(253, 224, 71, 0.14)' : 'rgba(34, 211, 238, 0.09)';
    ctx.beginPath();
    ctx.moveTo(255, 365);
    ctx.lineTo(298, 390);
    ctx.lineTo(255, 415);
    ctx.closePath();
    ctx.fill();

    // Left & Right Vertical RGB Tube Lights (cast soft ambient light!)
    const leftHue = viral ? '#fbbf24' : '#22d3ee';
    const rightHue = viral ? '#f472b6' : '#e879f9';

    // Ambient glow pools
    const leftGlow = ctx.createRadialGradient(24, 390, 6, 24, 390, 120);
    leftGlow.addColorStop(0, viral ? 'rgba(251, 191, 36, 0.25)' : 'rgba(34, 211, 238, 0.2)');
    leftGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(14, 260, 140, 260);

    const rightGlow = ctx.createRadialGradient(WORLD_W - 24, 390, 6, WORLD_W - 24, 390, 120);
    rightGlow.addColorStop(0, viral ? 'rgba(244, 114, 182, 0.28)' : 'rgba(232, 121, 249, 0.2)');
    rightGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(WORLD_W - 154, 260, 140, 260);

    // Physical RGB Tubes
    ctx.fillStyle = leftHue;
    roundedRect(ctx, 18, 280, 6, 210, 3);
    ctx.fill();
    ctx.fillStyle = rightHue;
    roundedRect(ctx, WORLD_W - 24, 280, 6, 210, 3);
    ctx.fill();

    // Cozy Potted Studio Plants in bottom corners
    this._drawPlant(ctx, 48, 725);
    this._drawPlant(ctx, WORLD_W - 48, 725);

    // Floor studio cable accent at bottom
    ctx.strokeStyle = 'rgba(15, 11, 28, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(90, 650);
    ctx.bezierCurveTo(180, 710, 340, 710, 440, 650);
    ctx.stroke();

    // Viral subtle animated border flash
    if (viral) {
      const pulse = 0.25 + 0.2 * Math.sin(t * 10);
      ctx.strokeStyle = `rgba(253, 224, 71, ${pulse})`;
      ctx.lineWidth = 10;
      roundedRect(ctx, 18, 18, WORLD_W - 36, WORLD_H - 36, 20);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawPlant(ctx, x, y) {
    // Pot
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();

    // Monstera leaves
    const leafAngles = [0, 1.25, 2.5, 3.75, 5.0];
    ctx.fillStyle = '#10b981';
    leafAngles.forEach((ang, i) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#059669';
      ctx.beginPath();
      ctx.ellipse(12, 0, 10, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  _drawTapTarget(ctx, game, t) {
    if (game.player.targetX === null || game.player.targetY === null) return;
    const r = 13 + Math.sin(t * 11) * 3;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(game.player.targetX, game.player.targetY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  _drawInboxCounter(ctx, game, t) {
    const st = STATIONS.inbox;
    const isDeliveryNeeded = game.player.carrying && game.player.carrying.ready;

    // Counter drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    roundedRect(ctx, st.x - st.w / 2 + 3, st.y - st.h / 2 + 7, st.w, st.h, 20);
    ctx.fill();

    // Pulsing delivery highlight
    if (isDeliveryNeeded) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 9);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 5 + pulse * 3;
      roundedRect(ctx, st.x - st.w / 2 - 5, st.y - st.h / 2 - 5, st.w + 10, st.h + 10, 23);
      ctx.stroke();
    }

    // Main counter desk
    ctx.fillStyle = '#1c1730';
    roundedRect(ctx, st.x - st.w / 2, st.y - st.h / 2, st.w, st.h, 18);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
    ctx.stroke();

    // Slot dividers / Empty slot placeholders
    CLIENT_SLOTS.forEach((slot) => {
      roundedRect(ctx, slot.x - 68, slot.y - 46, 136, 92, 13);
      ctx.fillStyle = 'rgba(10, 8, 22, 0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Small counter label
    ctx.fillStyle = 'rgba(52, 211, 153, 0.8)';
    ctx.font = '700 10px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLIENT INBOX — TAP ANY CLIENT TO CLAIM / DELIVER', st.x, st.y + st.h / 2 + 12);
  }

  _drawClients(ctx, game, t) {
    game.clients.forEach((c) => {
      const pct = Math.max(0, c.patience / c.maxPatience);
      const urgent = pct < 0.28;
      const shakeX = urgent ? Math.sin(t * 36) * 2.5 : 0;
      const cx = c.x + shakeX;
      const cy = c.y;

      const isSelected = game.player.preferredClientId === c.id;
      const isMyDelivery =
        game.player.carrying && game.player.carrying.ready && game.player.carrying.clientId === c.id;

      // Client Card
      roundedRect(ctx, cx - 65, cy - 43, 130, 86, 13);
      ctx.fillStyle = c.order.vip
        ? 'rgba(113, 63, 18, 0.88)'
        : c.claimed
        ? 'rgba(16, 65, 58, 0.72)'
        : '#231c3c';
      ctx.fill();

      ctx.lineWidth = isSelected || isMyDelivery ? 3.5 : 2.5;
      ctx.strokeStyle = isMyDelivery
        ? '#34d399'
        : urgent
        ? '#fb7185'
        : c.order.vip
        ? '#fde047'
        : c.order.color;
      ctx.stroke();

      // Illustrated Mini Client Character Bust (left side of card)
      this._drawClientPortrait(ctx, cx - 39, cy - 5, c.palette, pct, c.order.vip);

      // Order Name + Payout
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.order.vip ? '#fef08a' : '#ffffff';
      ctx.font = '700 12px Fredoka, sans-serif';
      ctx.fillText(c.order.shortLabel, cx - 14, cy - 26);

      ctx.fillStyle = '#34d399';
      ctx.font = '700 11px "Space Grotesk", sans-serif';
      const viralTag = game.events.isViralActive() ? ` $${c.order.baseCash * 2}` : ` $${c.order.baseCash}`;
      ctx.fillText(viralTag.trim(), cx - 14, cy - 10);

      // Required step icons row (🎥 💻 📈)
      const stepIcons = { film: '🎥', edit: '💻', boost: '📈' };
      c.order.steps.forEach((stKey, idx) => {
        const sx = cx - 6 + idx * 23;
        const sy = cy + 10;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        roundedRect(ctx, sx - 9, sy - 9, 18, 18, 5);
        ctx.fill();
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stepIcons[stKey], sx, sy + 1);
      });

      // Claimed pill indicator
      if (c.claimed) {
        ctx.fillStyle = isMyDelivery ? '#34d399' : '#22d3ee';
        roundedRect(ctx, cx + 16, cy - 41, 44, 14, 6);
        ctx.fill();
        ctx.fillStyle = '#09111f';
        ctx.font = '700 8px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isMyDelivery ? 'DELIVER!' : 'ACTIVE', cx + 38, cy - 33.5);
      }

      // Patience bar along bottom of card
      const bx = cx - 56;
      const by = cy + 28;
      const bw = 112;
      const bh = 8;
      ctx.fillStyle = '#0b1020';
      roundedRect(ctx, bx, by, bw, bh, 4);
      ctx.fill();
      ctx.fillStyle = pct > 0.5 ? '#34d399' : pct > 0.25 ? '#fbbf24' : '#fb7185';
      if (bw * pct > 2) {
        roundedRect(ctx, bx, by, bw * pct, bh, 4);
        ctx.fill();
      }
    });
  }

  _drawClientPortrait(ctx, x, y, palette, patiencePct, isVip) {
    ctx.save();
    ctx.translate(x, y);

    // Shirt / Shoulders
    ctx.fillStyle = isVip ? '#eab308' : palette.shirt;
    ctx.beginPath();
    ctx.arc(0, 16, 15, Math.PI, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(0, -1, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.arc(0, -4, 12.2, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    // VIP Crown
    if (isVip) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.lineTo(-10, -21);
      ctx.lineTo(-4, -16);
      ctx.lineTo(0, -23);
      ctx.lineTo(4, -16);
      ctx.lineTo(10, -21);
      ctx.lineTo(9, -12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4, -1, 1.7, 0, Math.PI * 2);
    ctx.arc(4, -1, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Expression based on patience
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (patiencePct < 0.3) {
      // Angry brows & frown
      ctx.moveTo(-7, -5);
      ctx.lineTo(-2, -3);
      ctx.moveTo(7, -5);
      ctx.lineTo(2, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 7, 3.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (patiencePct < 0.55) {
      // Neutral line
      ctx.moveTo(-3.5, 4.5);
      ctx.lineTo(3.5, 4.5);
      ctx.stroke();
    } else {
      // Happy smile
      ctx.arc(0, 3.5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawStationBase(ctx, st, isNeeded, lvl, t, overrideColor = null) {
    const borderCol = overrideColor || st.color;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    roundedRect(ctx, st.x - st.w / 2 + 4, st.y - st.h / 2 + 8, st.w, st.h, 20);
    ctx.fill();

    // Pulsing guide ring when player should visit this station
    if (isNeeded) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 9);
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 4.5 + pulse * 3.5;
      roundedRect(ctx, st.x - st.w / 2 - 6, st.y - st.h / 2 - 6, st.w + 12, st.h + 12, 24);
      ctx.stroke();
    }

    // Desk body
    ctx.fillStyle = '#201936';
    roundedRect(ctx, st.x - st.w / 2, st.y - st.h / 2, st.w, st.h, 18);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = borderCol;
    ctx.stroke();

    // Inner desk mat
    ctx.fillStyle = st.accent;
    roundedRect(ctx, st.x - st.w / 2 + 8, st.y - st.h / 2 + 8, st.w - 16, st.h - 28, 13);
    ctx.fill();

    // Station Name along bottom edge
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 11px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.name.toUpperCase(), st.x, st.y + st.h / 2 - 11);

    // Upgrade Level Pill (top-right corner)
    if (lvl !== null) {
      ctx.fillStyle = borderCol;
      roundedRect(ctx, st.x + st.w / 2 - 38, st.y - st.h / 2 - 9, 36, 18, 8);
      ctx.fill();
      ctx.fillStyle = '#09111f';
      ctx.font = '700 10px "Space Grotesk", sans-serif';
      ctx.fillText(`Lv.${lvl}`, st.x + st.w / 2 - 20, st.y - st.h / 2);
    }
  }

  _drawCameraStation(ctx, game, t) {
    const st = STATIONS.camera;
    const lvl = game.state.upgrades.camera + 1;
    const isNeeded =
      game.player.carrying &&
      !game.player.carrying.ready &&
      game.player.carrying.order.steps[game.player.carrying.stepIndex] === 'film';

    this._drawStationBase(ctx, st, isNeeded, lvl, t);

    const cx = st.x;
    const cy = st.y - 10;

    // Tripod legs
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx - 22, cy + 32);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx + 22, cy + 32);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx, cy + 34);
    ctx.stroke();

    // Lv.2+ Ring Light Glow!
    if (lvl >= 2) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = lvl >= 4 ? 5 : 4;
      ctx.beginPath();
      ctx.arc(cx - 32, cy - 4, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.fill();
    }

    // Lv.3+ Softbox Key Light
    if (lvl >= 3) {
      ctx.fillStyle = '#f8fafc';
      roundedRect(ctx, cx + 24, cy - 22, 22, 26, 4);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Camera Body (evolves from pocket gimbal -> cinema rig!)
    if (lvl === 1) {
      // Compact Osmo Pocket
      ctx.fillStyle = '#1e293b';
      roundedRect(ctx, cx - 10, cy - 14, 20, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Mirrorless / FX3 / Cinema Rig
      const bodyW = lvl >= 4 ? 42 : 34;
      const bodyH = lvl >= 4 ? 26 : 22;
      ctx.fillStyle = lvl >= 4 ? '#0f172a' : '#1e293b';
      roundedRect(ctx, cx - bodyW / 2, cy - bodyH / 2, bodyW, bodyH, 6);
      ctx.fill();
      ctx.strokeStyle = lvl >= 4 ? '#fbbf24' : '#64748b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Matte Lens barrel
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(cx + 2, cy, lvl >= 4 ? 10 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(cx + 2, cy, 4, 0, Math.PI * 2);
      ctx.fill();

      // Top shotgun mic / cinema handle
      ctx.fillStyle = '#475569';
      roundedRect(ctx, cx - 12, cy - bodyH / 2 - 7, 24, 5, 2.5);
      ctx.fill();
    }

    // Blinking REC dot while filming!
    const isFilming = game.player.activeStationId === 'camera' || game.aiBot.filmProgress > 0;
    if (isFilming) {
      if (Math.sin(t * 14) > -0.2) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx - 46, cy - 30, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fecaca';
      ctx.font = '700 10px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('REC', cx - 37, cy - 29);
    }
  }

  _drawMacBookStation(ctx, game, t) {
    const st = STATIONS.macbook;
    const lvl = game.state.upgrades.macbook + 1;
    const job = game.stationJobs.macbook;
    const crashed = game.events.isMacBookCrashed();

    const playerNeedsEdit =
      game.player.carrying &&
      !game.player.carrying.ready &&
      game.player.carrying.order.steps[game.player.carrying.stepIndex] === 'edit';
    const isNeeded = crashed || (job && job.done) || (!job && playerNeedsEdit);

    this._drawStationBase(
      ctx,
      st,
      isNeeded,
      lvl,
      t,
      crashed ? '#fb7185' : job && job.done ? '#34d399' : null
    );

    const cx = st.x;
    const cy = st.y - 10;

    // Lv.2+ Side Monitors / Ultrawide
    if (lvl >= 2) {
      ctx.fillStyle = '#0f172a';
      roundedRect(ctx, cx - 54, cy - 28, 22, 34, 4);
      ctx.fill();
      ctx.strokeStyle = crashed ? '#fb7185' : '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (lvl >= 4) {
      ctx.fillStyle = '#0f172a';
      roundedRect(ctx, cx + 32, cy - 28, 22, 34, 4);
      ctx.fill();
      ctx.strokeStyle = crashed ? '#fb7185' : '#e879f9';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Main Display / MacBook Screen
    const scrW = lvl >= 3 ? 64 : 52;
    const scrH = lvl >= 3 ? 38 : 32;
    ctx.fillStyle = crashed ? '#1d4ed8' : '#0b1120';
    roundedRect(ctx, cx - scrW / 2, cy - scrH / 2 - 4, scrW, scrH, 5);
    ctx.fill();
    ctx.strokeStyle = lvl >= 3 ? '#cbd5e1' : '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // MacBook keyboard deck or Mac Studio aluminum cube
    ctx.fillStyle = '#cbd5e1';
    if (lvl >= 3) {
      roundedRect(ctx, cx - 18, cy + 18, 36, 12, 4);
      ctx.fill();
    } else {
      roundedRect(ctx, cx - 30, cy + 16, 60, 9, 3);
      ctx.fill();
    }

    // Screen content: BSOD crash vs live timeline rendering vs idle!
    if (crashed) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 13px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(':( BSOD', cx, cy - 8);
      ctx.fillStyle = '#fecaca';
      ctx.font = '700 9px Fredoka, sans-serif';
      ctx.fillText(`TAP ${game.events.crashHitsLeft}x!`, cx, cy + 6);

      // Glitch spark lines
      if (Math.sin(t * 30) > 0) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy - 26);
        ctx.lineTo(cx - 10, cy - 18);
        ctx.lineTo(cx - 18, cy - 12);
        ctx.stroke();
      }
    } else if (job) {
      // Live animated Premiere/FinalCut timeline bars!
      const barW = scrW - 14;
      ctx.fillStyle = '#1e293b';
      roundedRect(ctx, cx - barW / 2, cy - 12, barW, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundedRect(ctx, cx - barW / 2, cy - 12, barW * job.progress, 7, 3);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      roundedRect(ctx, cx - barW / 2, cy - 2, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = '#e879f9';
      roundedRect(ctx, cx - barW / 2, cy - 2, barW * Math.min(1, job.progress * 1.15), 6, 3);
      ctx.fill();

      // Status pill floating above station
      this._drawAutoStationBadge(ctx, st, job, t);
    } else {
      // Subtle idle playhead bars
      ctx.fillStyle = 'rgba(34, 211, 238, 0.32)';
      roundedRect(ctx, cx - 18, cy - 9, 36, 4, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(232, 121, 249, 0.32)';
      roundedRect(ctx, cx - 18, cy - 1, 24, 4, 2);
      ctx.fill();
    }
  }

  _drawAdsStation(ctx, game, t) {
    const st = STATIONS.ads;
    const lvl = game.state.upgrades.ads + 1;
    const job = game.stationJobs.ads;

    const playerNeedsBoost =
      game.player.carrying &&
      !game.player.carrying.ready &&
      game.player.carrying.order.steps[game.player.carrying.stepIndex] === 'boost';
    const isNeeded = (job && job.done) || (!job && playerNeedsBoost);

    this._drawStationBase(ctx, st, isNeeded, lvl, t, job && job.done ? '#34d399' : null);

    const cx = st.x;
    const cy = st.y - 10;

    // Console dashboard screen
    const scrW = lvl >= 3 ? 96 : 74;
    const scrH = 42;
    ctx.fillStyle = '#140c29';
    roundedRect(ctx, cx - scrW / 2, cy - scrH / 2, scrW, scrH, 7);
    ctx.fill();
    ctx.strokeStyle = lvl >= 4 ? '#fde047' : '#e879f9';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Animated rising analytics bars!
    const bars = lvl >= 3 ? 6 : 4;
    const gap = (scrW - 20) / bars;
    for (let i = 0; i < bars; i++) {
      const wave = job && !job.done ? Math.sin(t * 10 + i) * 5 : Math.sin(t * 2.5 + i) * 2;
      const h = Math.max(6, 10 + i * 3.8 + wave);
      ctx.fillStyle = i === bars - 1 ? '#34d399' : '#e879f9';
      roundedRect(ctx, cx - scrW / 2 + 11 + i * gap, cy + 16 - h, gap - 4, h, 2.5);
      ctx.fill();
    }

    // Trend arrow line
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - scrW / 2 + 12, cy + 6);
    ctx.lineTo(cx - 4, cy - 2);
    ctx.lineTo(cx + scrW / 2 - 14, cy - 13);
    ctx.stroke();

    if (job) {
      this._drawAutoStationBadge(ctx, st, job, t);
    }
  }

  _drawAutoStationBadge(ctx, st, job, t) {
    const bx = st.x;
    const by = st.y - st.h / 2 - 18 + (job.done ? Math.sin(t * 10) * 3.5 : 0);

    if (job.done) {
      ctx.fillStyle = '#34d399';
      roundedRect(ctx, bx - 44, by - 12, 88, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#052e16';
      ctx.font = '700 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✅ GRAB DONE', bx, by + 0.5);
    } else {
      ctx.fillStyle = 'rgba(11, 8, 22, 0.9)';
      roundedRect(ctx, bx - 46, by - 12, 92, 24, 10);
      ctx.fill();
      ctx.strokeStyle = job.boosted ? '#fde047' : st.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Progress bar inside badge
      ctx.fillStyle = '#1e293b';
      roundedRect(ctx, bx - 38, by + 2, 76, 6, 3);
      ctx.fill();
      ctx.fillStyle = job.boosted ? '#fde047' : st.color;
      roundedRect(ctx, bx - 38, by + 2, Math.max(4, 76 * job.progress), 6, 3);
      ctx.fill();

      ctx.fillStyle = job.boosted ? '#fde047' : '#e2e8f0';
      ctx.font = '700 9px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(job.boosted ? '⚡ TURBO 1.5x' : 'AUTO-RENDER', bx, by - 5);
    }
  }

  _drawCoffeeStation(ctx, game, t) {
    const st = STATIONS.coffee;
    const ready = game.state.dashCooldown <= 0 && game.state.dashTimer <= 0;
    const active = game.state.dashTimer > 0;

    this._drawStationBase(ctx, st, ready, null, t, active ? '#fde047' : ready ? '#22d3ee' : '#475569');

    const cx = st.x;
    const cy = st.y - 8;

    // Matte black Espresso Machine body
    ctx.fillStyle = '#0f172a';
    roundedRect(ctx, cx - 28, cy - 24, 56, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Metallic chrome top bar & pressure gauge
    ctx.fillStyle = '#94a3b8';
    roundedRect(ctx, cx - 24, cy - 20, 48, 12, 4);
    ctx.fill();
    ctx.fillStyle = ready || active ? '#22d3ee' : '#475569';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Coffee Mug
    ctx.fillStyle = '#f8fafc';
    roundedRect(ctx, cx - 10, cy + 2, 20, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx + 11, cy + 9, 4.5, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Animated steam wisps when ready!
    if (ready || active) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        const sy = cy - 4 - ((t * 22 + (i + 1) * 8) % 18);
        const sx = cx + i * 6 + Math.sin(t * 6 + i) * 2.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 6);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      ctx.fillStyle = active ? '#fde047' : '#22d3ee';
      roundedRect(ctx, cx - 40, st.y - st.h / 2 - 14, 80, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#09111f';
      ctx.font = '700 9.5px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(active ? '⚡ ACTIVE!' : '☕ TAP DASH!', cx, st.y - st.h / 2 - 5);
    } else {
      const pct = 1 - game.state.dashCooldown / DASH_COOLDOWN;
      ctx.fillStyle = '#0f172a';
      roundedRect(ctx, cx - 34, st.y - st.h / 2 - 12, 68, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      roundedRect(ctx, cx - 32, st.y - st.h / 2 - 10, Math.max(4, 64 * pct), 10, 5);
      ctx.fill();
    }
  }

  _drawPlayer(ctx, game, t) {
    const p = game.player;
    const dashing = game.state.dashTimer > 0;

    // Cyan dash afterimage trail
    p.trail.forEach((tr) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, (tr.life / 0.22) * 0.42);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(tr.x, tr.y - 6, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    const bob = Math.sin(p.bobPhase) * 2.8;
    drawSakadaCharacter(ctx, p.x, p.y, {
      scale: 1.04,
      bob,
      facing: p.facing,
      dashing,
      working: p.filmProgress > 0,
      speedLvl: game.state.upgrades.speed,
      time: t,
      showName: true
    });

    // Carried item holographic badge above head
    if (p.carrying) {
      this._drawCarriedBubble(ctx, p.x, p.y - 46 + bob, p.carrying, p.filmProgress);
    }
  }

  _drawAIBot(ctx, game, t) {
    const bot = game.aiBot;
    const hover = Math.sin(t * 6.5) * 4;
    const isPro = bot.level >= 2;

    ctx.save();
    ctx.translate(bot.x, bot.y);

    // Glowing hover shadow
    ctx.fillStyle = isPro ? 'rgba(253, 224, 71, 0.28)' : 'rgba(52, 211, 153, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 20, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, hover);

    // Pro wings
    if (isPro) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.lineTo(-29, -9);
      ctx.lineTo(-24, 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, -2);
      ctx.lineTo(29, -9);
      ctx.lineTo(24, 6);
      ctx.closePath();
      ctx.fill();
    }

    // Antenna
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -27);
    ctx.stroke();
    ctx.fillStyle = isPro ? '#fde047' : '#34d399';
    ctx.beginPath();
    ctx.arc(0, -28, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Capsule drone body
    ctx.fillStyle = '#f8fafc';
    roundedRect(ctx, -18, -19, 36, 30, 14);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isPro ? '#fbbf24' : '#10b981';
    ctx.stroke();

    // LED Visor face
    ctx.fillStyle = '#0f172a';
    roundedRect(ctx, -13, -12, 26, 15, 7);
    ctx.fill();

    // Glowing bot eyes (^ ^)
    ctx.strokeStyle = isPro ? '#fde047' : '#34d399';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-5.5, -4, 3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5.5, -4, 3, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Name Tag
    ctx.fillStyle = 'rgba(11, 8, 22, 0.78)';
    roundedRect(ctx, -23, 16, 46, 13, 6);
    ctx.fill();
    ctx.fillStyle = isPro ? '#fde047' : '#6ee7b7';
    ctx.font = '700 8.5px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isPro ? 'AI PRO' : 'AI BOT', 0, 22.8);

    ctx.restore();

    if (bot.carrying) {
      this._drawCarriedBubble(ctx, bot.x, bot.y - 44 + hover, bot.carrying, bot.filmProgress);
    }
  }

  _drawCarriedBubble(ctx, x, y, carrying, progress) {
    const ready = carrying.ready;
    const step = ready ? 'done' : carrying.order.steps[carrying.stepIndex];
    const icon = ready ? '✅' : step === 'film' ? '🎥' : step === 'edit' ? '💻' : '📈';

    ctx.fillStyle = ready ? '#34d399' : '#18122b';
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ready ? '#ffffff' : carrying.order.color;
    ctx.stroke();

    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, x, y + 1);

    // Circular filming progress ring
    if (progress > 0) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.stroke();
    }
  }

  _drawTrolls(ctx, game, t) {
    game.events.trolls.forEach((tr) => {
      const bob = Math.sin(t * 7 + tr.bobOffset) * 4;
      const x = tr.x;
      const y = tr.y + bob;
      const pct = Math.max(0, tr.life / tr.maxLife);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      roundedRect(ctx, x - 66, y - 24 + 5, 132, 52, 14);
      ctx.fill();

      // Angry red comment bubble
      ctx.fillStyle = '#4c0519';
      roundedRect(ctx, x - 66, y - 26, 132, 52, 14);
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#fb7185';
      ctx.stroke();

      // Header tag
      ctx.fillStyle = '#fb7185';
      roundedRect(ctx, x - 44, y - 35, 88, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '700 9px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔨 TAP TO BAN!', x, y - 27);

      // Troll comment text
      ctx.fillStyle = '#ffe4e6';
      ctx.font = '700 13px Fredoka, sans-serif';
      ctx.fillText(`"${tr.text}"`, x, y - 4);

      // Urgency fuse bar
      ctx.fillStyle = '#1f0711';
      roundedRect(ctx, x - 52, y + 11, 104, 6, 3);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      roundedRect(ctx, x - 52, y + 11, Math.max(3, 104 * pct), 6, 3);
      ctx.fill();
    });
  }
}
