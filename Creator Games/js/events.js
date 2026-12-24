// ============================================================
// Sakada Studio Rush — Creator Chaos Events Director
// Viral Algorithm 2x, Render Crash, VIP Sponsor, Troll Raid
// ============================================================

import { TROLL_COMMENTS, STATIONS } from './config.js';
import { AudioFX } from './audio.js';

export class ChaosEventDirector {
  constructor() {
    this.reset();
  }

  reset() {
    this.nextEventIn = 17; // First event pops ~17s into the shift
    this.lastEventType = null;

    // Active states
    this.viralTimer = 0;
    this.crashHitsLeft = 0; // > 0 means MacBook crashed!
    this.crashAutoFixProgress = 0;
    this.trolls = []; // { id, x, y, text, life, maxLife, bobOffset }
    this.nextTrollId = 1;

    // Banner state (for transient announcements like VIP or Milestone)
    this.flashBanner = null; // { type, icon, title, sub, timer }

    // Stats for summary / share card
    this.stats = {
      trollsBanned: 0,
      crashesFixed: 0,
      vipsDelivered: 0,
      viralTriggered: 0
    };
  }

  showFlashBanner(type, icon, title, sub, duration = 3.6) {
    this.flashBanner = { type, icon, title, sub, timer: duration };
  }

  isViralActive() {
    return this.viralTimer > 0;
  }

  isMacBookCrashed() {
    return this.crashHitsLeft > 0;
  }

  getActiveBanner() {
    if (this.flashBanner && this.flashBanner.timer > 0) {
      return {
        type: this.flashBanner.type,
        icon: this.flashBanner.icon,
        title: this.flashBanner.title,
        sub: this.flashBanner.sub,
        timerText: ''
      };
    }
    if (this.crashHitsLeft > 0) {
      return {
        type: 'crash',
        icon: '💥',
        title: 'RENDER CRASH ON MACBOOK!',
        sub: `Tap MacBook ${this.crashHitsLeft}x or stand by to reboot (+$65)`,
        timerText: `${this.crashHitsLeft} TAP`
      };
    }
    if (this.trolls.length > 0) {
      return {
        type: 'troll',
        icon: '🔨',
        title: 'TROLL RAID IN CHAT!',
        sub: 'Tap red comments to BAN them before patience drops!',
        timerText: `${this.trolls.length} LEFT`
      };
    }
    if (this.viralTimer > 0) {
      return {
        type: 'viral',
        icon: '🔥',
        title: 'VIRAL ALGORITHM 2X!',
        sub: 'Double Cash & Double Followers on every delivery!',
        timerText: `${Math.ceil(this.viralTimer)}s`
      };
    }
    return null;
  }

  update(dt, game) {
    if (this.flashBanner) {
      this.flashBanner.timer -= dt;
      if (this.flashBanner.timer <= 0) {
        this.flashBanner = null;
      }
    }

    if (this.viralTimer > 0) {
      this.viralTimer = Math.max(0, this.viralTimer - dt);
    }

    // Update active trolls
    for (let i = this.trolls.length - 1; i >= 0; i--) {
      const t = this.trolls[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.trolls.splice(i, 1);
        // Troll escapes: drains a tiny bit of patience from waiting clients
        game.clients.forEach((c) => {
          c.patience = Math.max(1.5, c.patience - 2.6);
        });
        game.spawnFloater(t.x, t.y, 'TROLL TOXIC! -PATIENCE', '#fb7185', 14);
        game.addShake(4);
      }
    }

    // Don't spawn new chaos events in the final 7 seconds
    if (game.state.timeLeft <= 7) return;

    // Wait while crash or trolls are still active so chaos stays fair & readable
    if (this.crashHitsLeft > 0 || this.trolls.length > 0) return;

    this.nextEventIn -= dt;
    if (this.nextEventIn <= 0) {
      this._triggerRandomEvent(game);
      this.nextEventIn = 18 + Math.random() * 7;
    }
  }

  _triggerRandomEvent(game) {
    const pool = ['viral', 'troll', 'vip', 'crash'];
    // Avoid repeating the exact same event twice in a row
    let candidates = pool.filter((e) => e !== this.lastEventType);
    // Only spawn VIP if there is room (or replace oldest? better: only when < 3 clients)
    if (game.clients.length >= 3) {
      candidates = candidates.filter((e) => e !== 'vip');
    }
    if (candidates.length === 0) candidates = ['viral'];

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.lastEventType = chosen;

    if (chosen === 'viral') {
      this.viralTimer = 12;
      this.stats.viralTriggered++;
      AudioFX.viral();
      game.spawnConfetti(270, 260, 26);
      game.addShake(5);
    } else if (chosen === 'crash') {
      this.crashHitsLeft = 3;
      this.crashAutoFixProgress = 0;
      AudioFX.crash();
      game.addShake(9);
      const mb = STATIONS.macbook;
      game.spawnParticles(mb.x, mb.y, '#fb7185', 18, 160);
      game.spawnFloater(mb.x, mb.y - 54, 'BSOD CRASH! 💥', '#fb7185', 19);
    } else if (chosen === 'vip') {
      const spawned = game.spawnClient(true);
      if (spawned) {
        AudioFX.vip();
        this.showFlashBanner(
          'vip',
          '👑',
          'VIP BRAND DEAL ARRIVED!',
          'Tap the golden client for $520 + 16.5K Followers!',
          4.2
        );
        game.addShake(4);
      } else {
        // Fallback to viral if inbox filled up on the same frame
        this.viralTimer = 10;
        AudioFX.viral();
      }
    } else if (chosen === 'troll') {
      this._spawnTrollWave(game);
    }
  }

  _spawnTrollWave(game) {
    const spots = [
      { x: 145, y: 295 },
      { x: 390, y: 290 },
      { x: 270, y: 465 },
      { x: 270, y: 335 }
    ];
    // Shuffle spots and spawn 3 trolls
    const shuffled = spots.sort(() => Math.random() - 0.5).slice(0, 3);
    const usedTexts = new Set();

    shuffled.forEach((pt, idx) => {
      let text = TROLL_COMMENTS[Math.floor(Math.random() * TROLL_COMMENTS.length)];
      while (usedTexts.has(text)) {
        text = TROLL_COMMENTS[Math.floor(Math.random() * TROLL_COMMENTS.length)];
      }
      usedTexts.add(text);

      this.trolls.push({
        id: this.nextTrollId++,
        x: pt.x + (Math.random() - 0.5) * 32,
        y: pt.y + (Math.random() - 0.5) * 20,
        text,
        life: 6.8 + idx * 0.5,
        maxLife: 6.8 + idx * 0.5,
        bobOffset: Math.random() * Math.PI * 2
      });
    });

    AudioFX.crash();
    game.addShake(4);
  }

  handleTapTroll(worldX, worldY, game) {
    for (let i = this.trolls.length - 1; i >= 0; i--) {
      const t = this.trolls[i];
      if (Math.abs(worldX - t.x) < 68 && Math.abs(worldY - t.y) < 30) {
        this.trolls.splice(i, 1);
        this.stats.trollsBanned++;
        const bonusCash = this.isViralActive() ? 70 : 35;
        const bonusFollowers = this.isViralActive() ? 1600 : 800;
        game.state.cash += bonusCash;
        game.state.followers += bonusFollowers;
        game.checkMilestone();
        AudioFX.trollBan();
        game.spawnParticles(t.x, t.y, '#fb7185', 14, 140);
        game.spawnFloater(t.x, t.y - 12, `🔨 BANNED! +$${bonusCash}`, '#34d399', 18);
        return true;
      }
    }
    return false;
  }

  hitCrashFix(game, sourceX, sourceY) {
    if (this.crashHitsLeft <= 0) return false;
    this.crashHitsLeft--;
    AudioFX.fixClick();
    const mb = STATIONS.macbook;
    game.spawnParticles(mb.x, mb.y, '#22d3ee', 10, 110);

    if (this.crashHitsLeft <= 0) {
      this.crashAutoFixProgress = 0;
      this.stats.crashesFixed++;
      const bonus = this.isViralActive() ? 130 : 65;
      game.state.cash += bonus;
      AudioFX.done();
      game.spawnConfetti(mb.x, mb.y, 16);
      game.spawnFloater(sourceX || mb.x, (sourceY || mb.y) - 46, `REBOOTED! +$${bonus}`, '#34d399', 20);
      return true;
    } else {
      game.spawnFloater(mb.x, mb.y - 40, `FIXING... (${this.crashHitsLeft})`, '#22d3ee', 16);
    }
    return true;
  }
}
