// Cute Storybook Arcade Web Audio Synthesizer + Relaxing Background Music
class PrincessAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.bgmFilter = null;

    this.enabled = true;
    this.bgmEnabled = true;

    // Lookahead scheduler state for relaxing BGM loop
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.nextNoteTime = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.28 : 0;
      this.master.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1.0;
      this.sfxGain.connect(this.master);

      // Warm lowpass filter for cozy relaxing BGM
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 2100;
      this.bgmFilter.Q.value = 0.6;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? 0.42 : 0;
      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.master);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.28 : 0, this.ctx.currentTime, 0.03);
    }
    return this.enabled;
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.42 : 0, this.ctx.currentTime, 0.05);
    }
    return this.bgmEnabled;
  }

  // --- RELAXING STORYBOOK BGM (Cozy 112 BPM F-Major Pluck & Rhodes Groove) ---
  startBgm() {
    this.init();
    if (!this.ctx) return;
    if (this.bgmPlaying) return;

    this.bgmPlaying = true;
    this.bgmStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.06;

    const scheduleAhead = 0.16;
    const stepDur = 60 / 112 / 2; // 8th note at 112 BPM (~0.268s)

    const tick = () => {
      if (!this.bgmPlaying || !this.ctx) return;
      while (this.nextNoteTime < this.ctx.currentTime + scheduleAhead) {
        this._scheduleBgmStep(this.bgmStep, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.bgmStep = (this.bgmStep + 1) % 64;
      }
    };

    this.bgmTimer = setInterval(tick, 50);
    tick();
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  _scheduleBgmStep(step, t, stepDur) {
    // 8 bars (64 eighth-notes), cheerful relaxing F major progression
    // Bar 0: Fmaj7 | Bar 1: Dm7 | Bar 2: Gm7 | Bar 3: C9
    // Bar 4: Fmaj7 | Bar 5: Am7 | Bar 6: Bbmaj7 | Bar 7: C7
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    const chords = [
      [65, 69, 72, 76], // Fmaj7
      [62, 65, 69, 72], // Dm7
      [67, 70, 74, 77], // Gm7
      [60, 64, 67, 70], // C7
      [65, 69, 72, 76], // Fmaj7
      [69, 72, 76, 79], // Am7
      [70, 74, 77, 81], // Bbmaj7
      [60, 64, 67, 70], // C7
    ];

    const bassRoots = [53, 50, 55, 48, 53, 57, 58, 48]; // F3, D3, G3, C3, F3, A3, Bb3, C3

    // Playful breezy celesta/marimba melody (null = gentle rest)
    const melody = [
      // Bar 0 (Fmaj7)
      77, null, 81, null, 79, 77, 76, null,
      // Bar 1 (Dm7)
      74, null, 77, null, 76, null, 72, null,
      // Bar 2 (Gm7)
      74, null, 77, 79, 81, null, 79, null,
      // Bar 3 (C7)
      76, null, 72, null, 74, 76, 79, null,
      // Bar 4 (Fmaj7)
      81, null, 84, null, 81, 79, 77, null,
      // Bar 5 (Am7)
      76, null, 79, null, 77, 76, 72, null,
      // Bar 6 (Bbmaj7)
      74, null, 77, 81, 79, null, 77, null,
      // Bar 7 (C7)
      76, null, 74, 72, 79, null, null, null,
    ];

    // 1. Soft Electric-Piano Chord on beats 1 & 3 (steps 0 and 4)
    if (beatInBar === 0 || beatInBar === 4) {
      const chord = chords[bar];
      const vol = beatInBar === 0 ? 0.085 : 0.055;
      chord.forEach((midi, idx) => {
        this._playBgmTone(this._midiToFreq(midi), t + idx * 0.012, stepDur * 3.4, 'sine', vol);
      });
    }

    // 2. Cozy Walking Pluck Bass (steps 0, 3, 4, 6)
    const root = bassRoots[bar];
    if (beatInBar === 0) {
      this._playBgmTone(this._midiToFreq(root), t, stepDur * 2.2, 'triangle', 0.22);
    } else if (beatInBar === 3) {
      this._playBgmTone(this._midiToFreq(root + 7), t, stepDur * 1.1, 'sine', 0.14);
    } else if (beatInBar === 4) {
      this._playBgmTone(this._midiToFreq(root + 7), t, stepDur * 1.9, 'triangle', 0.18);
    } else if (beatInBar === 6) {
      this._playBgmTone(this._midiToFreq(root + 12), t, stepDur * 1.1, 'sine', 0.12);
    }

    // 3. Light Cheerful Melody Pluck
    const note = melody[step];
    if (note !== null) {
      const freq = this._midiToFreq(note);
      this._playBgmTone(freq, t, stepDur * 1.65, 'triangle', 0.17);
      // Soft bell overtone shimmer
      this._playBgmTone(freq * 2, t, stepDur * 0.6, 'sine', 0.035);
    }

    // 4. Gentle Light Shaker / Woodblock Pulse on off-beats (steps 2 and 6)
    if (beatInBar === 2 || beatInBar === 6) {
      this._playSoftTick(t, beatInBar === 2 ? 0.045 : 0.03);
    }
  }

  _playBgmTone(freq, startTime, duration, type, volume) {
    if (!this.ctx || !this.bgmFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(this.bgmFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _playSoftTick(startTime, volume) {
    if (!this.ctx || !this.bgmFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, startTime);
    osc.frequency.exponentialRampToValueAtTime(620, startTime + 0.035);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.04);

    osc.connect(gain);
    gain.connect(this.bgmFilter);
    osc.start(startTime);
    osc.stop(startTime + 0.045);
  }

  // --- SOUND EFFECTS ---
  _ready() {
    if (!this.enabled) return false;
    this.init();
    return Boolean(this.ctx && this.sfxGain);
  }

  playJump(isDouble = false) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startFreq = isDouble ? 460 : 320;
    const endFreq = isDouble ? 960 : 720;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.16);
    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  playBalloonPop(colorType) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const chords = {
      pink: [587.33, 880],
      red: [659.25, 987.77, 1318.5],
      yellow: [783.99, 1046.5, 1318.5, 1567.98],
    };
    const notes = chords[colorType] || chords.pink;
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  playBump() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.24);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  playThemeShift() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const start = t + i * 0.06;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  playGameOver() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    [440, 392, 349.23, 293.66].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.16;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.24, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }
}

window.PrincessAudio = PrincessAudio;
