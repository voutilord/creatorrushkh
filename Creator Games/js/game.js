// ============================================================
// Sakada Studio Rush — Core Multitasking Gameplay Engine
// Drop-to-Render, Tap-Specific-Client, Coffee Dash, AI Bot
// ============================================================

import {
  WORLD_W,
  WORLD_H,
  FOLLOWER_GOAL,
  SHIFT_DURATION,
  DASH_DURATION,
  DASH_COOLDOWN,
  DASH_SPEED_MULT,
  DASH_WORK_MULT,
  HANDS_ON_TURBO_MULT,
  ORDER_TYPES,
  UPGRADES_CONFIG,
  CLIENT_SLOTS,
  STATIONS,
  CLIENT_PALETTES,
  formatFollowers
} from './config.js';
import { AudioFX } from './audio.js';
import { ChaosEventDirector } from './events.js';

export class StudioGame {
  constructor(callbacks) {
    this.callbacks = callbacks || {};
    this.events = new ChaosEventDirector();
    this.keys = {};
    this.resetData();
  }

  resetData() {
    this.state = {
      running: false,
      paused: false,
      gameOver: false,
      cash: 0,
      totalCashEarned: 0,
      followers: 0,
      hearts: 3,
      combo: 0,
      maxCombo: 1,
      comboTimer: 0,
      delivered: 0,
      timeLeft: SHIFT_DURATION,
      spawnTimer: 1.0,
      totalTime: 0,
      milestoneHit: false,
      dashTimer: 0,
      dashCooldown: 0,
      upgrades: {
        camera: 0,
        macbook: 0,
        ads: 0,
        editor: 0,
        speed: 0
      }
    };

    this.player = {
      x: 270,
      y: 386,
      r: 25,
      targetX: null,
      targetY: null,
      preferredClientId: null,
      targetStationId: null,
      facing: 1,
      bobPhase: 0,
      carrying: null, // { clientId, order, stepIndex, ready }
      activeStationId: null,
      filmProgress: 0,
      trail: [] // dash afterimages
    };

    this.aiBot = {
      active: false,
      level: 0,
      x: 270,
      y: 470,
      r: 21,
      carrying: null,
      bobPhase: 0,
      filmProgress: 0
    };

    // Drop-to-render & drop-to-boost stations!
    this.stationJobs = {
      macbook: null, // { clientId, order, stepIndex, progress, done, boosted }
      ads: null
    };

    this.clients = [];
    this.particles = [];
    this.floaters = [];
    this.nextClientId = 1;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.cameraFlash = 0;
    this.events.reset();
  }

  startNewShift() {
    this.resetData();
    this.state.running = true;
    AudioFX.startBgm();
    AudioFX.setIntensity(0);
    // Spawn 2 clients quickly so action is instant!
    this.spawnClient(false);
    this.state.spawnTimer = 2.4;
  }

  togglePause() {
    if (!this.state.running || this.state.gameOver) return false;
    this.state.paused = !this.state.paused;
    if (this.state.paused) {
      AudioFX.pauseBgm();
    } else {
      AudioFX.startBgm();
    }
    return this.state.paused;
  }

  stopToTitle() {
    this.state.running = false;
    this.state.paused = false;
    this.state.gameOver = false;
    AudioFX.pauseBgm();
  }

  addShake(mag = 6, dur = 0.22) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  spawnParticles(x, y, color, count = 12, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        r: 2.8 + Math.random() * 4.5,
        color,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75
      });
    }
  }

  spawnConfetti(x, y, count = 22) {
    const colors = ['#fbbf24', '#34d399', '#22d3ee', '#e879f9', '#fb7185', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const v = 130 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v + (Math.random() - 0.5) * 140,
        vy: Math.sin(angle) * v,
        r: 3.5 + Math.random() * 3.8,
        color: colors[i % colors.length],
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3,
        gravity: 340
      });
    }
  }

  spawnFloater(x, y, text, color = '#ffffff', size = 18) {
    this.floaters.push({ x, y, text, color, size, life: 1.05, maxLife: 1.05 });
  }

  getProcessDuration(step) {
    if (step === 'film') return UPGRADES_CONFIG.camera.levels[this.state.upgrades.camera].speed;
    if (step === 'edit') return UPGRADES_CONFIG.macbook.levels[this.state.upgrades.macbook].speed;
    if (step === 'boost') return UPGRADES_CONFIG.ads.levels[this.state.upgrades.ads].speed;
    return 2.0;
  }

  triggerCoffeeDash() {
    if (!this.state.running || this.state.paused || this.state.gameOver) return false;
    if (this.state.dashCooldown > 0 || this.state.dashTimer > 0) return false;

    this.state.dashTimer = DASH_DURATION;
    this.state.dashCooldown = DASH_COOLDOWN;
    AudioFX.dash();
    this.spawnParticles(this.player.x, this.player.y, '#22d3ee', 18, 175);
    this.spawnFloater(this.player.x, this.player.y - 36, '☕ HYPER FOCUS!', '#22d3ee', 20);
    this.addShake(4, 0.14);
    return true;
  }

  buyUpgrade(key) {
    if (!this.state.running || this.state.paused || this.state.gameOver) return false;
    const cfg = UPGRADES_CONFIG[key].levels;
    const lvl = this.state.upgrades[key];
    if (lvl >= cfg.length - 1) return false;
    const cost = cfg[lvl + 1].cost;
    if (this.state.cash < cost) return false;

    AudioFX.init();
    this.state.cash -= cost;
    this.state.upgrades[key] = lvl + 1;
    AudioFX.upgrade();

    if (key === 'editor') {
      this.aiBot.active = true;
      this.aiBot.level = lvl + 1;
      this.spawnConfetti(this.aiBot.x, this.aiBot.y, 20);
      this.spawnFloater(
        this.aiBot.x,
        this.aiBot.y - 34,
        lvl === 0 ? 'AI BOT HIRED! 🤖' : 'AI AGENT PRO! ⚡',
        '#34d399',
        20
      );
    } else {
      const targetSt = STATIONS[key] || this.player;
      this.spawnConfetti(targetSt.x, targetSt.y, 18);
      this.spawnFloater(targetSt.x, targetSt.y - 38, `UPGRADED: ${cfg[lvl + 1].name}!`, '#fbbf24', 18);
    }
    return true;
  }

  spawnClient(forceVip = false) {
    if (this.clients.length >= CLIENT_SLOTS.length) return false;

    const usedSlots = new Set(this.clients.map((c) => c.slotIndex));
    let slotIndex = 0;
    while (usedSlots.has(slotIndex) && slotIndex < CLIENT_SLOTS.length) slotIndex++;

    let template;
    if (forceVip) {
      template = ORDER_TYPES.vip;
    } else {
      const pool = [ORDER_TYPES.short, ORDER_TYPES.short, ORDER_TYPES.sponsored];
      if (this.state.timeLeft < 102) pool.push(ORDER_TYPES.sponsored, ORDER_TYPES.review);
      if (this.state.timeLeft < 68) pool.push(ORDER_TYPES.review);
      template = pool[Math.floor(Math.random() * pool.length)];
    }

    const palette = CLIENT_PALETTES[Math.floor(Math.random() * CLIENT_PALETTES.length)];
    const slot = CLIENT_SLOTS[slotIndex];

    this.clients.push({
      id: this.nextClientId++,
      slotIndex,
      x: slot.x,
      y: 72, // slides down smoothly into slot
      targetX: slot.x,
      targetY: slot.y,
      palette,
      order: template,
      patience: template.patience,
      maxPatience: template.patience,
      claimed: false
    });
    AudioFX.pop();
    return true;
  }

  checkMilestone() {
    if (!this.state.milestoneHit && this.state.followers >= FOLLOWER_GOAL) {
      this.state.milestoneHit = true;
      AudioFX.milestone();
      this.spawnConfetti(WORLD_W / 2, 260, 48);
      this.addShake(7, 0.3);
      this.events.showFlashBanner(
        'milestone',
        '🏆',
        '100K PLAY BUTTON UNLOCKED!',
        'Keep pushing for S+ Legend Rank!',
        4.5
      );
    }
  }

  handleTap(worldX, worldY) {
    if (!this.state.running || this.state.paused || this.state.gameOver) return;
    AudioFX.init();

    // 1. Instant tap-to-ban trolls!
    if (this.events.handleTapTroll(worldX, worldY, this)) {
      return;
    }

    // 2. Direct tap on crashed MacBook repairs 1 hit instantly!
    const mb = STATIONS.macbook;
    if (
      this.events.isMacBookCrashed() &&
      Math.abs(worldX - mb.x) < mb.w / 2 + 24 &&
      Math.abs(worldY - mb.y) < mb.h / 2 + 24
    ) {
      this.events.hitCrashFix(this, mb.x, mb.y);
      return;
    }

    // 3. Tap specific Client Inbox slot!
    for (const slot of CLIENT_SLOTS) {
      if (Math.abs(worldX - slot.x) < 74 && Math.abs(worldY - slot.y) < 62) {
        // If carrying a ready video, snapping to the matching client's slot makes mobile delivery buttery-smooth!
        if (this.player.carrying && this.player.carrying.ready) {
          const match = this.clients.find((c) => c.id === this.player.carrying.clientId);
          if (match) {
            const mSlot = CLIENT_SLOTS[match.slotIndex];
            this.player.preferredClientId = match.id;
            this.player.targetStationId = 'inbox';
            this.player.targetX = mSlot.standX;
            this.player.targetY = mSlot.standY;
            this.spawnParticles(mSlot.x, mSlot.y, '#34d399', 7, 80);
            return;
          }
        }
        const clickedClient = this.clients.find((c) => c.slotIndex === slot.index);
        this.player.preferredClientId = clickedClient ? clickedClient.id : null;
        this.player.targetStationId = 'inbox';
        this.player.targetX = slot.standX;
        this.player.targetY = slot.standY;
        this.spawnParticles(slot.x, slot.y, clickedClient ? clickedClient.order.color : '#34d399', 6, 75);
        return;
      }
    }

    // 4. Tap Espresso Bar -> walk OR instant dash if ready!
    const cof = STATIONS.coffee;
    if (Math.abs(worldX - cof.x) < cof.w / 2 + 16 && Math.abs(worldY - cof.y) < cof.h / 2 + 16) {
      if (this.state.dashCooldown <= 0 && this.state.dashTimer <= 0) {
        this.triggerCoffeeDash();
      } else {
        this.player.targetStationId = 'coffee';
        this.player.targetX = cof.standX;
        this.player.targetY = cof.standY;
        this.spawnFloater(cof.x, cof.y - 30, `BREWING ${Math.ceil(this.state.dashCooldown)}s`, '#38bdf8', 14);
      }
      return;
    }

    // 5. Tap Camera / MacBook / Ads Console
    for (const id of ['camera', 'macbook', 'ads']) {
      const st = STATIONS[id];
      if (Math.abs(worldX - st.x) < st.w / 2 + 20 && Math.abs(worldY - st.y) < st.h / 2 + 20) {
        this.player.preferredClientId = null;
        this.player.targetStationId = id;
        this.player.targetX = st.standX;
        this.player.targetY = st.standY;
        this.spawnParticles(st.x, st.y, st.color, 6, 75);
        return;
      }
    }

    // 6. Free studio floor tap
    this.player.preferredClientId = null;
    this.player.targetStationId = null;
    this.player.targetX = Math.max(46, Math.min(WORLD_W - 46, worldX));
    this.player.targetY = Math.max(228, Math.min(WORLD_H - 52, worldY));
    this.spawnParticles(this.player.targetX, this.player.targetY, '#38bdf8', 5, 60);
  }

  completeDelivery(client, x, y) {
    const adsMult = UPGRADES_CONFIG.ads.levels[this.state.upgrades.ads].bonusMult;
    const viralMult = this.events.isViralActive() ? 2.0 : 1.0;

    this.state.combo = Math.min(this.state.combo + 1, 9);
    this.state.maxCombo = Math.max(this.state.maxCombo, this.state.combo);
    this.state.comboTimer = 9.5;
    const comboBonus = 1 + (this.state.combo - 1) * 0.16;

    const earnedCash = Math.round(client.order.baseCash * adsMult * comboBonus * viralMult);
    const earnedFollowers = Math.round(client.order.baseFollowers * adsMult * comboBonus * viralMult);

    this.state.cash += earnedCash;
    this.state.totalCashEarned += earnedCash;
    this.state.followers += earnedFollowers;
    this.state.delivered += 1;

    // Delivering shaves 1.2s off Coffee Dash cooldown!
    this.state.dashCooldown = Math.max(0, this.state.dashCooldown - 1.2);

    if (client.order.vip) {
      this.events.stats.vipsDelivered++;
      this.addShake(6, 0.25);
    }

    AudioFX.cash(this.state.combo);
    this.spawnFloater(x, y - 34, `+$${earnedCash}`, '#34d399', 22);
    this.spawnFloater(x, y - 58, `+${formatFollowers(earnedFollowers)} 👥`, '#22d3ee', 16);

    if (this.state.combo >= 3 || client.order.vip) {
      this.spawnConfetti(x, y, client.order.vip ? 30 : 20);
      this.spawnFloater(
        x,
        y - 82,
        client.order.vip ? '👑 VIP NAILED!' : `${this.state.combo}x COMBO!`,
        '#fbbf24',
        19
      );
    } else {
      this.spawnParticles(x, y, '#34d399', 14, 145);
    }

    this.clients = this.clients.filter((c) => c.id !== client.id);
    this.checkMilestone();
  }

  _purgeClientJobs(clientId) {
    if (this.player.carrying && this.player.carrying.clientId === clientId) {
      this.player.carrying = null;
      this.player.filmProgress = 0;
    }
    if (this.aiBot.carrying && this.aiBot.carrying.clientId === clientId) {
      this.aiBot.carrying = null;
      this.aiBot.filmProgress = 0;
    }
    if (this.stationJobs.macbook && this.stationJobs.macbook.clientId === clientId) {
      this.stationJobs.macbook = null;
    }
    if (this.stationJobs.ads && this.stationJobs.ads.clientId === clientId) {
      this.stationJobs.ads = null;
    }
  }

  _isNearPoint(ent, px, py, radius = 48) {
    return Math.hypot(ent.x - px, ent.y - py) <= radius;
  }

  _isNearStation(ent, st, pad = 42) {
    return (
      ent.x > st.x - st.w / 2 - pad &&
      ent.x < st.x + st.w / 2 + pad &&
      ent.y > st.y - st.h / 2 - pad &&
      ent.y < st.y + st.h / 2 + pad
    );
  }

  update(dt) {
    this.state.totalTime += dt;
    if (!this.state.running || this.state.paused || this.state.gameOver) return;

    // Timers
    this.state.timeLeft -= dt;
    if (this.state.timeLeft <= 0) {
      this.state.timeLeft = 0;
      this._finishShift('SHIFT COMPLETE', this.state.milestoneHit ? '100K Creator Legend! 🏆' : 'Great Hustle! 🎬');
      return;
    }

    // Dynamic BGM tempo boost during Viral 2x or Final 20s Rush!
    const highIntensity = this.events.isViralActive() || this.state.timeLeft <= 20 ? 1 : 0;
    AudioFX.setIntensity(highIntensity);

    if (this.state.dashTimer > 0) {
      this.state.dashTimer = Math.max(0, this.state.dashTimer - dt);
    }
    if (this.state.dashCooldown > 0) {
      this.state.dashCooldown = Math.max(0, this.state.dashCooldown - dt);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.cameraFlash > 0) {
      this.cameraFlash = Math.max(0, this.cameraFlash - dt * 4);
    }

    // Combo decay
    if (this.state.combo > 0) {
      this.state.comboTimer -= dt;
      if (this.state.comboTimer <= 0) {
        this.state.combo = 0;
      }
    }

    // Client Spawner
    this.state.spawnTimer -= dt;
    if (this.state.spawnTimer <= 0) {
      this.spawnClient(false);
      const pace = this.state.timeLeft < 35 ? 3.2 : this.state.timeLeft < 75 ? 4.3 : 5.2;
      this.state.spawnTimer = pace + Math.random() * 1.1;
    }

    // Update Clients
    for (let i = this.clients.length - 1; i >= 0; i--) {
      const c = this.clients[i];
      c.y += (c.targetY - c.y) * Math.min(1, dt * 8);
      c.patience -= dt;
      if (c.patience <= 0) {
        AudioFX.angry();
        this.addShake(8, 0.25);
        this.spawnFloater(c.x, c.y + 10, 'LOST CLIENT! -1 ❤️', '#fb7185', 18);
        this.spawnParticles(c.x, c.y, '#fb7185', 16, 135);
        this._purgeClientJobs(c.id);
        this.clients.splice(i, 1);
        this.state.combo = 0;
        this.state.hearts -= 1;
        if (this.state.hearts <= 0) {
          this._finishShift('BURNOUT!', 'Too Many Missed Deadlines 😅');
          return;
        }
      }
    }

    // Chaos Events
    this.events.update(dt, this);

    // Update Player Movement
    this._updatePlayerMovement(dt);

    // Update Station Auto-Processing (Drop-to-Render / Drop-to-Boost!)
    this._updateAutoStations(dt);

    // Update Player Interactions
    this._updatePlayerInteractions(dt);

    // Update AI Editor Bot
    this._updateAIBot(dt);

    // Update particles & floaters
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.y -= 44 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
  }

  _updatePlayerMovement(dt) {
    const baseSpeed = UPGRADES_CONFIG.speed.levels[this.state.upgrades.speed].moveSpeed;
    const speed = this.state.dashTimer > 0 ? baseSpeed * DASH_SPEED_MULT : baseSpeed;

    let vx = 0;
    let vy = 0;
    if (this.keys['w'] || this.keys['arrowup']) vy -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) vy += 1;
    if (this.keys['a'] || this.keys['arrowleft']) vx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) vx += 1;

    let moved = false;
    if (vx !== 0 || vy !== 0) {
      this.player.targetX = null;
      this.player.targetY = null;
      this.player.targetStationId = null;
      const len = Math.hypot(vx, vy);
      this.player.x += (vx / len) * speed * dt;
      this.player.y += (vy / len) * speed * dt;
      if (vx !== 0) this.player.facing = vx > 0 ? 1 : -1;
      moved = true;
    } else if (this.player.targetX !== null && this.player.targetY !== null) {
      const dx = this.player.targetX - this.player.x;
      const dy = this.player.targetY - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 5) {
        const step = Math.min(dist, speed * dt);
        this.player.x += (dx / dist) * step;
        this.player.y += (dy / dist) * step;
        if (Math.abs(dx) > 2) this.player.facing = dx > 0 ? 1 : -1;
        moved = true;
      } else {
        this.player.x = this.player.targetX;
        this.player.y = this.player.targetY;
        this.player.targetX = null;
        this.player.targetY = null;
      }
    }

    if (moved) {
      this.player.bobPhase += dt * (this.state.dashTimer > 0 ? 19 : 13);
      if (this.state.dashTimer > 0) {
        this.player.trail.push({ x: this.player.x, y: this.player.y, life: 0.22 });
      }
    }

    for (let i = this.player.trail.length - 1; i >= 0; i--) {
      this.player.trail[i].life -= dt;
      if (this.player.trail[i].life <= 0) this.player.trail.splice(i, 1);
    }

    // Clamp to navigable studio floor
    this.player.x = Math.max(40, Math.min(WORLD_W - 40, this.player.x));
    this.player.y = Math.max(226, Math.min(WORLD_H - 44, this.player.y));
  }

  _updateAutoStations(dt) {
    const workDashMult = this.state.dashTimer > 0 ? DASH_WORK_MULT : 1.0;

    for (const id of ['macbook', 'ads']) {
      const job = this.stationJobs[id];
      const st = STATIONS[id];
      if (!job || job.done) continue;

      // Render Crash freezes MacBook until rebooted!
      if (id === 'macbook' && this.events.isMacBookCrashed()) {
        job.boosted = false;
        continue;
      }

      const playerNearby = this._isNearStation(this.player, st, 52);
      const botNearby = this.aiBot.active && this._isNearStation(this.aiBot, st, 48);
      job.boosted = playerNearby || botNearby;

      const turboMult = playerNearby ? HANDS_ON_TURBO_MULT * workDashMult : botNearby ? 1.35 : 1.0;
      const duration = this.getProcessDuration(st.step);

      job.progress += (dt * turboMult) / duration;
      if (job.progress >= 1) {
        job.progress = 1;
        job.done = true;
        job.boosted = false;
        job.stepIndex += 1;
        if (job.stepIndex >= job.order.steps.length) {
          job.ready = true;
        }
        AudioFX.done();
        this.spawnParticles(st.x, st.y, st.color, 14, 130);
        this.spawnFloater(
          st.x,
          st.y - 46,
          job.ready ? 'RENDER DONE! ✅' : 'EDIT DONE! → 📈',
          '#34d399',
          16
        );
      }
    }
  }

  _updatePlayerInteractions(dt) {
    const p = this.player;
    const workDashMult = this.state.dashTimer > 0 ? DASH_WORK_MULT : 1.0;

    // --- 1. CLIENT INBOX INTERACTION ---
    if (p.y <= 268) {
      // Deliver if carrying a ready project
      if (p.carrying && p.carrying.ready) {
        const targetClient = this.clients.find((c) => c.id === p.carrying.clientId);
        if (targetClient) {
          const slot = CLIENT_SLOTS[targetClient.slotIndex];
          if (Math.abs(p.x - slot.standX) < 120) {
            this.completeDelivery(targetClient, p.x, p.y);
            p.carrying = null;
            p.preferredClientId = null;
          }
        } else {
          p.carrying = null;
        }
      } else if (!p.carrying) {
        // Claim preferred tapped client first, otherwise nearest/most urgent unclaimed client
        let chosen = null;
        if (p.preferredClientId) {
          const pref = this.clients.find((c) => c.id === p.preferredClientId && !c.claimed && c.y > 125);
          if (pref && Math.abs(p.x - CLIENT_SLOTS[pref.slotIndex].standX) < 62) {
            chosen = pref;
          }
        }
        if (!chosen) {
          const unclaimed = this.clients
            .filter((c) => !c.claimed && c.y > 125 && Math.abs(p.x - CLIENT_SLOTS[c.slotIndex].standX) < 76)
            .sort((a, b) => a.patience / a.maxPatience - b.patience / b.maxPatience);
          chosen = unclaimed[0] || null;
        }

        if (chosen) {
          chosen.claimed = true;
          p.preferredClientId = null;
          p.carrying = {
            clientId: chosen.id,
            order: chosen.order,
            stepIndex: 0,
            ready: false
          };
          AudioFX.pop();
          this.spawnParticles(p.x, p.y - 12, chosen.order.color, 10, 95);
          this.spawnFloater(p.x, p.y - 42, `GOT: ${chosen.order.shortLabel}!`, chosen.order.color, 15);
        }
      }
    }

    // --- 2. CAMERA BAY (Hands-On Filming) ---
    const cam = STATIONS.camera;
    if (
      p.carrying &&
      !p.carrying.ready &&
      p.carrying.order.steps[p.carrying.stepIndex] === 'film' &&
      this._isNearStation(p, cam, 54)
    ) {
      p.activeStationId = 'camera';
      const duration = this.getProcessDuration('film');
      p.filmProgress += (dt * workDashMult) / duration;
      if (p.filmProgress >= 1) {
        p.filmProgress = 0;
        p.activeStationId = null;
        p.carrying.stepIndex += 1;
        if (p.carrying.stepIndex >= p.carrying.order.steps.length) {
          p.carrying.ready = true;
        }
        this.cameraFlash = 1.0;
        AudioFX.shutter();
        this.spawnParticles(cam.x, cam.y, cam.color, 15, 130);
        this.spawnFloater(
          cam.x,
          cam.y - 46,
          p.carrying.ready ? 'FILMED! DELIVER 📥' : 'FILMED! → MACBOOK 💻',
          '#fbbf24',
          16
        );
      }
    } else {
      p.filmProgress = Math.max(0, p.filmProgress - dt * 1.4);
      if (p.activeStationId === 'camera') p.activeStationId = null;
    }

    // --- 3. MACBOOK & ADS CONSOLE (Drop-to-Render + Pickup + Swap + Crash Auto-Fix) ---
    for (const id of ['macbook', 'ads']) {
      const st = STATIONS[id];
      if (!this._isNearStation(p, st, 52)) continue;

      // Standing next to crashed MacBook auto-fixes it quickly too!
      if (id === 'macbook' && this.events.isMacBookCrashed()) {
        this.events.crashAutoFixProgress += dt * workDashMult;
        if (this.events.crashAutoFixProgress >= 0.42) {
          this.events.crashAutoFixProgress = 0;
          this.events.hitCrashFix(this, p.x, p.y);
        }
        continue;
      }

      const job = this.stationJobs[id];
      const playerNeedsThis =
        p.carrying && !p.carrying.ready && p.carrying.order.steps[p.carrying.stepIndex] === st.step;

      // Case A: Swap — station has a DONE job AND player brings a new job for this station!
      if (job && job.done && playerNeedsThis) {
        const incoming = p.carrying;
        p.carrying = {
          clientId: job.clientId,
          order: job.order,
          stepIndex: job.stepIndex,
          ready: Boolean(job.ready)
        };
        this.stationJobs[id] = {
          clientId: incoming.clientId,
          order: incoming.order,
          stepIndex: incoming.stepIndex,
          progress: 0,
          done: false,
          ready: false,
          boosted: true
        };
        AudioFX.dropOff();
        this.spawnParticles(st.x, st.y, st.color, 12, 110);
        this.spawnFloater(st.x, st.y - 46, 'SWAPPED! ⚡', '#22d3ee', 16);
      }
      // Case B: Pick up DONE job with empty hands
      else if (job && job.done && !p.carrying) {
        p.carrying = {
          clientId: job.clientId,
          order: job.order,
          stepIndex: job.stepIndex,
          ready: Boolean(job.ready)
        };
        this.stationJobs[id] = null;
        AudioFX.pop();
        this.spawnParticles(st.x, st.y, '#34d399', 10, 100);
      }
      // Case C: Drop off job to auto-render / auto-boost!
      else if (!job && playerNeedsThis) {
        this.stationJobs[id] = {
          clientId: p.carrying.clientId,
          order: p.carrying.order,
          stepIndex: p.carrying.stepIndex,
          progress: 0,
          done: false,
          ready: false,
          boosted: true
        };
        p.carrying = null;
        AudioFX.dropOff();
        this.spawnParticles(st.x, st.y, st.color, 10, 100);
        this.spawnFloater(
          st.x,
          st.y - 44,
          id === 'macbook' ? 'AUTO-RENDERING! 💻' : 'BOOSTING ADS! 📈',
          st.color,
          15
        );
      }
    }
  }

  _updateAIBot(dt) {
    if (!this.aiBot.active) return;

    const bot = this.aiBot;
    const cfg = UPGRADES_CONFIG.editor.levels[this.state.upgrades.editor];
    const botSpeed = cfg.botSpeed || 240;
    const workMult = cfg.workMult || 1.0;

    let tx = 270;
    let ty = 465;

    // Priority 0: Help reboot crashed MacBook if hands empty!
    if (!bot.carrying && this.events.isMacBookCrashed()) {
      tx = STATIONS.macbook.standX;
      ty = STATIONS.macbook.standY;
      if (this._isNearPoint(bot, tx, ty, 32)) {
        this.events.crashAutoFixProgress += dt * 1.15 * workMult;
        if (this.events.crashAutoFixProgress >= 0.45) {
          this.events.crashAutoFixProgress = 0;
          this.events.hitCrashFix(this, bot.x, bot.y);
        }
        return;
      }
    }
    // Priority 1: Deliver ready project
    else if (bot.carrying && bot.carrying.ready) {
      const targetClient = this.clients.find((c) => c.id === bot.carrying.clientId);
      if (!targetClient) {
        bot.carrying = null;
        return;
      }
      const slot = CLIENT_SLOTS[targetClient.slotIndex];
      tx = slot.standX;
      ty = slot.standY;
      if (this._isNearPoint(bot, tx, ty, 30)) {
        this.completeDelivery(targetClient, bot.x, bot.y);
        bot.carrying = null;
        return;
      }
    }
    // Priority 2: Process carried project
    else if (bot.carrying && !bot.carrying.ready) {
      const step = bot.carrying.order.steps[bot.carrying.stepIndex];
      const st = step === 'film' ? STATIONS.camera : step === 'edit' ? STATIONS.macbook : STATIONS.ads;
      tx = st.standX;
      ty = st.standY;

      if (this._isNearPoint(bot, tx, ty, 34)) {
        if (st.autoProcess) {
          // Drop off onto empty auto-station!
          if (!this.stationJobs[st.id]) {
            this.stationJobs[st.id] = {
              clientId: bot.carrying.clientId,
              order: bot.carrying.order,
              stepIndex: bot.carrying.stepIndex,
              progress: 0,
              done: false,
              ready: false,
              boosted: true
            };
            bot.carrying = null;
            AudioFX.dropOff();
          }
          // Otherwise wait beside it (boosts render speed!)
          return;
        } else {
          // Film at Camera
          const duration = (this.getProcessDuration('film') * 1.1) / workMult;
          bot.filmProgress += dt / duration;
          if (bot.filmProgress >= 1) {
            bot.filmProgress = 0;
            bot.carrying.stepIndex += 1;
            if (bot.carrying.stepIndex >= bot.carrying.order.steps.length) {
              bot.carrying.ready = true;
            }
            AudioFX.done();
            this.spawnParticles(st.x, st.y, st.color, 10, 110);
          }
          return;
        }
      }
    }
    // Priority 3: Pick up any DONE job sitting on Ads or MacBook!
    else if (!bot.carrying) {
      const readyStationId =
        this.stationJobs.ads && this.stationJobs.ads.done
          ? 'ads'
          : this.stationJobs.macbook && this.stationJobs.macbook.done
          ? 'macbook'
          : null;

      if (readyStationId) {
        const st = STATIONS[readyStationId];
        tx = st.standX;
        ty = st.standY;
        if (this._isNearPoint(bot, tx, ty, 32)) {
          const job = this.stationJobs[readyStationId];
          if (job && job.done) {
            bot.carrying = {
              clientId: job.clientId,
              order: job.order,
              stepIndex: job.stepIndex,
              ready: Boolean(job.ready)
            };
            this.stationJobs[readyStationId] = null;
            AudioFX.pop();
          }
          return;
        }
      } else {
        // Priority 4: Claim most urgent unclaimed client
        const unclaimed = this.clients
          .filter((c) => !c.claimed && c.y > 125)
          .sort((a, b) => a.patience / a.maxPatience - b.patience / b.maxPatience);
        const waiting = unclaimed[0];
        if (waiting) {
          const slot = CLIENT_SLOTS[waiting.slotIndex];
          tx = slot.standX;
          ty = slot.standY;
          if (this._isNearPoint(bot, tx, ty, 28)) {
            waiting.claimed = true;
            bot.carrying = {
              clientId: waiting.id,
              order: waiting.order,
              stepIndex: 0,
              ready: false
            };
            AudioFX.pop();
            return;
          }
        }
      }
    }

    // Move smoothly toward target
    const dx = tx - bot.x;
    const dy = ty - bot.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const step = Math.min(dist, botSpeed * dt);
      bot.x += (dx / dist) * step;
      bot.y += (dy / dist) * step;
      bot.bobPhase += dt * 11;
    }
  }

  _finishShift(badge, title) {
    this.state.running = false;
    this.state.gameOver = true;
    AudioFX.pauseBgm();

    const summary = {
      badge,
      title,
      cash: this.state.totalCashEarned,
      cashLeft: this.state.cash,
      followers: this.state.followers,
      delivered: this.state.delivered,
      maxCombo: this.state.maxCombo,
      hearts: this.state.hearts,
      milestoneHit: this.state.milestoneHit,
      upgrades: { ...this.state.upgrades },
      eventStats: { ...this.events.stats }
    };

    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver(summary);
    }
  }
}
