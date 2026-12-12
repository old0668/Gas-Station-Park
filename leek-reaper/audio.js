/**
 * Procedural Web Audio API sound engine for Leek Reaper.
 * No external audio files needed — crisp arcade SFX generated on the fly.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.lastWhooshAt = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // Ignore if not yet inside user gesture
      }
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
  }

  playWhoosh(speed = 1) {
    const nowMs = performance.now();
    if (nowMs - this.lastWhooshAt < 110) return;
    this.lastWhooshAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.11;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    const startFreq = Math.min(2400, 750 + speed * 25);
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + duration);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  playSlice(comboCount = 1, isGolden = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchFactor = Math.min(2.1, 1 + (comboCount - 1) * 0.1);

    // Crisp vegetable snap
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isGolden ? "triangle" : "sine";
    const baseFreq = isGolden ? 760 : 480;
    osc.frequency.setValueAtTime(baseFreq * pitchFactor, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9 * pitchFactor, now + 0.085);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Coin chime for golden leek or high combo
    if (isGolden || comboCount >= 3) {
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(isGolden ? 1318.5 : 1046.5 * pitchFactor, now + 0.03);
      bell.frequency.setValueAtTime(isGolden ? 1760 : 1318.5 * pitchFactor, now + 0.09);

      bellGain.gain.setValueAtTime(0.14, now + 0.03);
      bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      bell.connect(bellGain);
      bellGain.connect(ctx.destination);
      bell.start(now + 0.03);
      bell.stop(now + 0.3);
    }
  }

  playDiamondCrack() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.09);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playComboFanfare(count) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = count >= 5 ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  playFeverStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880, 1108.73];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(freq, t);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 2200;

      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  playBomb() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.38);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);

    // Police siren blip
    const siren = ctx.createOscillator();
    const sirenGain = ctx.createGain();
    siren.type = "square";
    siren.frequency.setValueAtTime(880, now);
    siren.frequency.setValueAtTime(660, now + 0.12);
    siren.frequency.setValueAtTime(880, now + 0.24);
    sirenGain.gain.setValueAtTime(0.08, now);
    sirenGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    siren.connect(sirenGain);
    sirenGain.connect(ctx.destination);
    siren.start(now);
    siren.stop(now + 0.37);
  }

  playBell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [880, 1320].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.02);
      gain.gain.setValueAtTime(0.15, now + idx * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.02);
      osc.stop(now + 0.56);
    });
  }

  playSharkBite() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sharp chomp + downward money drain slide
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.32);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);

    const bite = ctx.createOscillator();
    const biteGain = ctx.createGain();
    bite.type = "square";
    bite.frequency.setValueAtTime(220, now + 0.05);
    bite.frequency.exponentialRampToValueAtTime(55, now + 0.16);
    biteGain.gain.setValueAtTime(0.16, now + 0.05);
    biteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    bite.connect(biteGain);
    biteGain.connect(ctx.destination);
    bite.start(now + 0.05);
    bite.stop(now + 0.18);
  }

  playAdPopup() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Three cheeky retro pop-up notification pings
    [680, 920, 1140].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.setValueAtTime(freq * 1.18, t + 0.03);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  playCircuitHalt() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // High ice shimmer + power-down drop
    const shimmer = ctx.createOscillator();
    const sGain = ctx.createGain();
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(1760, now);
    shimmer.frequency.exponentialRampToValueAtTime(440, now + 0.36);
    sGain.gain.setValueAtTime(0.14, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    shimmer.connect(sGain);
    sGain.connect(ctx.destination);
    shimmer.start(now);
    shimmer.stop(now + 0.39);

    const drop = ctx.createOscillator();
    const dGain = ctx.createGain();
    drop.type = "triangle";
    drop.frequency.setValueAtTime(280, now);
    drop.frequency.exponentialRampToValueAtTime(60, now + 0.42);
    dGain.gain.setValueAtTime(0.18, now);
    dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    drop.connect(dGain);
    dGain.connect(ctx.destination);
    drop.start(now);
    drop.stop(now + 0.45);
  }

  playLawsuitGavel() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Double judge gavel knock
    [0, 0.14].forEach((delay) => {
      const t = now + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.09);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  playTeacherPenalty() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Comedic descending "wah-wah-waaaah" trombone slide
    const notes = [
      { freq: 392, start: 0.0, dur: 0.14 },
      { freq: 370, start: 0.14, dur: 0.14 },
      { freq: 349, start: 0.28, dur: 0.14 },
      { freq: 311, start: 0.42, dur: 0.34, slideTo: 233 }
    ];

    notes.forEach((n) => {
      const t = now + n.start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;

      osc.frequency.setValueAtTime(n.freq, t);
      if (n.slideTo) {
        osc.frequency.exponentialRampToValueAtTime(n.slideTo, t + n.dur);
      }

      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + n.dur + 0.02);
    });
  }
}

window.SoundEngine = SoundEngine;
