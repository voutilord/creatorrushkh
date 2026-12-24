// ============================================================
// Sakada Studio Rush — Procedural Web Audio Engine (BGM + SFX)
// Zero external MP3s — crisp synth arcade music & tactile SFX
// ============================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxMuted = false;
    this.bgmMuted = false;
    this.bgmRunning = false;
    this.bgmStep = 0;
    this.bgmTimer = null;
    this.intensity = 0; // 0 = normal, 1 = viral / rush!
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleSfx() {
    this.sfxMuted = !this.sfxMuted;
    return !this.sfxMuted;
  }

  toggleBgm() {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmMuted) {
      this.stopBgm();
    } else if (this.bgmRunning) {
      this._scheduleBgmLoop();
    }
    return !this.bgmMuted;
  }

  setIntensity(level) {
    this.intensity = level;
  }

  startBgm() {
    this.init();
    this.bgmRunning = true;
    if (!this.bgmMuted) {
      this._scheduleBgmLoop();
    }
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  pauseBgm() {
    this.bgmRunning = false;
    this.stopBgm();
  }

  _scheduleBgmLoop() {
    this.stopBgm();
    if (!this.bgmRunning || this.bgmMuted) return;

    // Cozy upbeat synthwave / lo-fi arcade groove in C minor / Eb major
    const bassLine = [130.81, 130.81, 155.56, 174.61, 196.0, 196.0, 174.61, 155.56];
    const arpNotes = [
      523.25, 622.25, 783.99, 622.25,
      587.33, 698.46, 880.0, 698.46,
      523.25, 622.25, 783.99, 1046.5,
      783.99, 698.46, 622.25, 587.33
    ];

    const step = this.bgmStep % 16;
    const stepMs = this.intensity > 0 ? 155 : 190;

    if (this.ctx && this.ctx.state === 'running') {
      const now = this.ctx.currentTime;

      // Soft punchy kick on beats 0, 4, 8, 12
      if (step % 4 === 0) {
        this._kick(now, 0.085);
      }

      // Crisp hi-hat tick on off-beats
      if (step % 2 === 1) {
        this._hat(now, this.intensity > 0 ? 0.025 : 0.016);
      }

      // Warm synth bass every 2 steps
      if (step % 2 === 0) {
        const bassFreq = bassLine[(step / 2) % bassLine.length];
        this._bgmNote(bassFreq, 'triangle', 0.16, 0.055, now);
      }

      // Plucky lead arp
      const leadFreq = arpNotes[step];
      if (step % 2 === 0 || this.intensity > 0) {
        this._bgmNote(leadFreq, 'sine', 0.11, this.intensity > 0 ? 0.032 : 0.024, now);
      }
    }

    this.bgmStep++;
    this.bgmTimer = setTimeout(() => this._scheduleBgmLoop(), stepMs);
  }

  _bgmNote(freq, type, dur, vol, startTime) {
    if (!this.ctx || this.bgmMuted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
  }

  _kick(startTime, vol) {
    if (!this.ctx || this.bgmMuted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.12);
  }

  _hat(startTime, vol) {
    if (!this.ctx || this.bgmMuted) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.03);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(startTime);
  }

  // ---- SFX Helpers ----
  playTone(freq, type = 'sine', duration = 0.12, gainVal = 0.14, slideTo = null, delay = 0) {
    if (this.sfxMuted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  pop() {
    this.playTone(520, 'triangle', 0.075, 0.14, 790);
  }

  dropOff() {
    this.playTone(440, 'sine', 0.07, 0.12, 620);
    this.playTone(620, 'triangle', 0.08, 0.11, 740, 0.05);
  }

  shutter() {
    this.playTone(900, 'square', 0.03, 0.06, 260);
    this.playTone(640, 'triangle', 0.06, 0.12, 920, 0.04);
  }

  done() {
    this.playTone(587.33, 'triangle', 0.09, 0.15, 880);
    this.playTone(880, 'triangle', 0.12, 0.14, null, 0.07);
  }

  cash(combo = 1) {
    const base = 523.25 + Math.min(combo, 7) * 42;
    this.playTone(base, 'sine', 0.09, 0.16);
    this.playTone(base * 1.25, 'sine', 0.11, 0.16, null, 0.055);
    this.playTone(base * 1.5, 'triangle', 0.2, 0.18, null, 0.11);
  }

  upgrade() {
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.13, 0.15, null, i * 0.052);
    });
  }

  dash() {
    this.playTone(300, 'sawtooth', 0.16, 0.09, 980);
    this.playTone(680, 'sine', 0.18, 0.13, 1280, 0.04);
  }

  viral() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.16, 0.15, null, i * 0.055);
    });
  }

  vip() {
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
      this.playTone(f, 'sine', 0.15, 0.16, null, i * 0.06);
    });
  }

  crash() {
    this.playTone(260, 'sawtooth', 0.14, 0.15, 85);
    this.playTone(180, 'square', 0.18, 0.13, 60, 0.11);
  }

  fixClick() {
    this.playTone(460, 'triangle', 0.07, 0.13, 720);
  }

  trollBan() {
    this.playTone(280, 'square', 0.06, 0.12, 120);
    this.playTone(720, 'triangle', 0.1, 0.15, 1060, 0.045);
  }

  angry() {
    this.playTone(215, 'sawtooth', 0.2, 0.13, 108);
    this.playTone(160, 'sawtooth', 0.26, 0.13, 86, 0.11);
  }

  milestone() {
    [523.25, 659.25, 783.99, 1046.5, 1174.66, 1567.98].forEach((f, i) => {
      this.playTone(f, 'triangle', 0.22, 0.17, null, i * 0.07);
    });
  }
}

export const AudioFX = new SoundEngine();
