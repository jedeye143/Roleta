/**
 * GIFT FEST! — Upbeat Praise & Thanksgiving Background Music Loop
 * Lively 125 BPM gospel-inspired chord progression (C -> G/B -> Am7 -> F -> C/E -> Dm7 -> G7 -> C)
 * with warm organ/piano stabs, bouncy bassline, joyful melody, and light rhythmic groove.
 */

// 8 bars × 8 eighth-note steps per bar (240ms per step ≈ 125 BPM)
const PROGRESSION = [
  {
    bass: [130.81, 0, 196.00, 0, 130.81, 0, 196.00, 146.83], // C
    chord: [261.63, 329.63, 392.00, 523.25],
    melody: [523.25, 0, 659.25, 587.33, 523.25, 0, 783.99, 0],
  },
  {
    bass: [123.47, 0, 196.00, 0, 123.47, 0, 196.00, 123.47], // G/B
    chord: [246.94, 293.66, 392.00, 493.88],
    melody: [587.33, 0, 783.99, 659.25, 587.33, 0, 493.88, 0],
  },
  {
    bass: [110.00, 0, 164.81, 0, 110.00, 0, 164.81, 130.81], // Am7
    chord: [220.00, 261.63, 329.63, 392.00],
    melody: [523.25, 659.25, 783.99, 0, 880.00, 783.99, 659.25, 0],
  },
  {
    bass: [174.61, 0, 130.81, 0, 174.61, 0, 196.00, 174.61], // F
    chord: [261.63, 349.23, 440.00, 523.25],
    melody: [698.46, 0, 880.00, 783.99, 698.46, 659.25, 587.33, 0],
  },
  {
    bass: [164.81, 0, 196.00, 0, 130.81, 0, 164.81, 196.00], // C/E
    chord: [261.63, 329.63, 392.00, 523.25],
    melody: [523.25, 587.33, 659.25, 0, 783.99, 0, 1046.50, 0],
  },
  {
    bass: [146.83, 0, 220.00, 0, 146.83, 0, 174.61, 196.00], // Dm7
    chord: [261.63, 293.66, 349.23, 440.00],
    melody: [880.00, 0, 698.46, 659.25, 587.33, 0, 659.25, 0],
  },
  {
    bass: [196.00, 0, 146.83, 0, 196.00, 0, 246.94, 196.00], // G7sus4 -> G7
    chord: [246.94, 293.66, 349.23, 392.00],
    melody: [783.99, 0, 698.46, 587.33, 659.25, 587.33, 493.88, 587.33],
  },
  {
    bass: [130.81, 0, 196.00, 0, 130.81, 164.81, 196.00, 0], // C turnaround
    chord: [261.63, 329.63, 392.00, 523.25],
    melody: [523.25, 0, 659.25, 783.99, 1046.50, 0, 783.99, 0],
  },
];

export class MusicBox {
  /**
   * @param {import('./audio-engine.js').AudioEngine} engine
   */
  constructor(engine) {
    this.engine = engine;
    this.timer = null;
    this.step = 0;
    this.busFilter = null;
    this.noiseBuffer = null;
  }

  ensureBus() {
    if (!this.engine.ctx || !this.engine.musicGain) return;
    if (!this.busFilter) {
      const filter = this.engine.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2800;
      filter.Q.value = 0.7;
      filter.connect(this.engine.musicGain);
      this.busFilter = filter;
    }
    if (!this.noiseBuffer) {
      const len = Math.floor(this.engine.ctx.sampleRate * 0.08);
      const buf = this.engine.ctx.createBuffer(1, len, this.engine.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
  }

  start() {
    if (this.timer || !this.engine.ctx || !this.engine.musicGain) return;
    this.ensureBus();
    this.timer = setInterval(() => this.tick(), 240);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playTone(freq, duration, peakGain, wave = 'sine', attack = 0.015) {
    if (!freq || !this.engine.ctx || !this.busFilter) return;
    const now = this.engine.ctx.currentTime;
    const osc = this.engine.ctx.createOscillator();
    const env = this.engine.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.busFilter);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playKick() {
    if (!this.engine.ctx || !this.busFilter) return;
    const now = this.engine.ctx.currentTime;
    const osc = this.engine.ctx.createOscillator();
    const env = this.engine.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

    env.gain.setValueAtTime(0.14, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(env);
    env.connect(this.busFilter);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playShaker(accent = false) {
    if (!this.engine.ctx || !this.busFilter || !this.noiseBuffer) return;
    const now = this.engine.ctx.currentTime;
    const src = this.engine.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.engine.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = accent ? 4200 : 6200;

    const env = this.engine.ctx.createGain();
    env.gain.setValueAtTime(accent ? 0.032 : 0.014, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + (accent ? 0.07 : 0.035));

    src.connect(hp);
    hp.connect(env);
    env.connect(this.busFilter);
    src.start(now);
    src.stop(now + 0.08);
  }

  tick() {
    const cfg = this.engine.getAudioSettings();
    if (cfg.muted || !cfg.musicEnabled || !this.engine.ctx || this.engine.ctx.state !== 'running') {
      return;
    }
    this.ensureBus();

    const totalSteps = PROGRESSION.length * 8;
    const pos = this.step % totalSteps;
    const barIdx = Math.floor(pos / 8);
    const sub = pos % 8;
    const bar = PROGRESSION[barIdx];
    this.step += 1;

    // 1. Light upbeat kick on beats 1 & 3 (steps 0, 4) + crisp clap/shaker on backbeats (2, 6)
    if (sub === 0 || sub === 4) {
      this.playKick();
    }
    if (sub === 2 || sub === 6) {
      this.playShaker(true);
    } else if (sub % 2 === 1) {
      this.playShaker(false);
    }

    // 2. Bouncy praise bassline
    const bassFreq = bar.bass[sub];
    if (bassFreq) {
      this.playTone(bassFreq, 0.28, 0.11, 'triangle', 0.01);
    }

    // 3. Syncopated joyful gospel organ/piano chord stabs (steps 0, 3, 6)
    if (sub === 0 || sub === 3 || sub === 6) {
      const dur = sub === 0 ? 0.42 : 0.28;
      const vol = sub === 0 ? 0.034 : 0.026;
      for (const note of bar.chord) {
        this.playTone(note, dur, vol, 'triangle', 0.012);
      }
    }

    // 4. Bright uplifting lead melody
    const melFreq = bar.melody[sub];
    if (melFreq) {
      this.playTone(melFreq, 0.34, 0.06, 'sine', 0.01);
      this.playTone(melFreq * 2, 0.22, 0.012, 'sine', 0.01);
    }
  }
}
