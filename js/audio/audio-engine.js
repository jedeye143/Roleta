/**
 * GIFT FEST! — Web Audio API Engine
 * Handles audio unlock on first user gesture, master/channel gain control, and overlap throttling.
 */

import { SfxLibrary } from './sfx-library.js';
import { MusicBox } from './music-box.js';

export class AudioEngine {
  /**
   * @param {import('../core/store.js').AppStore} store
   */
  constructor(store) {
    this.store = store;
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.lastPlayed = new Map();
    this.sfx = new SfxLibrary(this);
    this.music = new MusicBox(this);
    this.unlocked = false;

    this.store.subscribe((_state, type) => {
      if (type === 'settings' || type === 'reset' || type === 'import') {
        this.applySettings();
      }
    });
  }

  getAudioSettings() {
    return this.store.getState().settings.audio;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.unlocked = true;
    const cfg = this.getAudioSettings();
    if (cfg.musicEnabled && !cfg.muted) {
      this.music.start();
    }
    return true;
  }

  applySettings() {
    const cfg = this.getAudioSettings();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(cfg.muted ? 0 : cfg.masterVolume, now, 0.04);
      this.sfxGain.gain.setTargetAtTime(cfg.sfxEnabled ? cfg.sfxVolume : 0, now, 0.04);
      this.musicGain.gain.setTargetAtTime(cfg.musicEnabled ? cfg.musicVolume : 0, now, 0.08);
    }

    if (this.unlocked) {
      if (cfg.musicEnabled && !cfg.muted) {
        this.music.start();
      } else {
        this.music.stop();
      }
    }
  }

  toggleMute() {
    const cfg = this.getAudioSettings();
    this.store.updateSettings({ audio: { muted: !cfg.muted } });
  }

  /**
   * Prevents overlapping bursts of the same sound effect.
   * @param {string} key
   * @param {number} minIntervalMs
   */
  canPlay(key, minIntervalMs = 45) {
    const cfg = this.getAudioSettings();
    if (cfg.muted || !cfg.sfxEnabled) return false;
    if (!this.unlocked) this.unlock();
    if (!this.ctx || this.ctx.state === 'suspended') return false;

    const now = performance.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < minIntervalMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  playTone(freq, duration, { type = 'sine', gain = 0.25, delay = 0, slideTo = null } = {}) {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playNoiseBurst(duration, { filterFreq = 1800, gain = 0.16, delay = 0 } = {}) {
    if (!this.ctx || !this.sfxGain) return;
    const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.1;

    const now = this.ctx.currentTime + delay;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }
}
