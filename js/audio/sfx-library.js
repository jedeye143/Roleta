/**
 * GIFT FEST! — Synthesized Sound Effects Library
 * Zero external audio files required; works 100% offline.
 */

export class SfxLibrary {
  /**
   * @param {import('./audio-engine.js').AudioEngine} engine
   */
  constructor(engine) {
    this.engine = engine;
  }

  click() {
    if (!this.engine.getAudioSettings().uiSounds) return;
    if (!this.engine.canPlay('click', 60)) return;
    this.engine.playTone(620, 0.06, { type: 'triangle', gain: 0.14, slideTo: 420 });
  }

  wheelTick(pitchBoost = 0) {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('tick', 40)) return;
    this.engine.playTone(760 + pitchBoost * 180, 0.045, { type: 'triangle', gain: 0.15, slideTo: 320 });
  }

  boxOpen() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('boxOpen', 180)) return;
    this.engine.playNoiseBurst(0.24, { filterFreq: 2100, gain: 0.16 });
    this.engine.playTone(392, 0.18, { type: 'sine', gain: 0.18, delay: 0.08, slideTo: 587 });
    this.engine.playTone(784, 0.35, { type: 'triangle', gain: 0.16, delay: 0.2 });
    this.engine.playTone(1046.5, 0.42, { type: 'sine', gain: 0.14, delay: 0.3 });
  }

  envelopeOpen() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('envOpen', 180)) return;
    this.engine.playNoiseBurst(0.28, { filterFreq: 2900, gain: 0.14 });
    this.engine.playTone(523.25, 0.2, { type: 'sine', gain: 0.14, delay: 0.12 });
    this.engine.playTone(783.99, 0.28, { type: 'sine', gain: 0.16, delay: 0.22 });
  }

  slotSpinTick() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('slotTick', 55)) return;
    this.engine.playTone(520, 0.04, { type: 'square', gain: 0.05 });
  }

  slotLock(reelIndex = 0) {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay(`slotLock-${reelIndex}`, 100)) return;
    const base = 360 + reelIndex * 110;
    this.engine.playTone(base, 0.12, { type: 'triangle', gain: 0.2, slideTo: base * 1.25 });
  }

  clawMove() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('clawMove', 260)) return;
    this.engine.playTone(170, 0.45, { type: 'sawtooth', gain: 0.06, slideTo: 210 });
  }

  clawDrop() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('clawDrop', 260)) return;
    this.engine.playTone(280, 0.35, { type: 'triangle', gain: 0.12, slideTo: 130 });
  }

  clawGrab() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('clawGrab', 200)) return;
    this.engine.playTone(260, 0.12, { type: 'square', gain: 0.09, slideTo: 480 });
    this.engine.playTone(520, 0.16, { type: 'sine', gain: 0.14, delay: 0.08 });
  }

  countdownBeep(finalGo = false) {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('countdown', 120)) return;
    if (finalGo) {
      this.engine.playTone(880, 0.35, { type: 'triangle', gain: 0.22 });
      this.engine.playTone(1318.5, 0.4, { type: 'sine', gain: 0.16, delay: 0.06 });
    } else {
      this.engine.playTone(523.25, 0.18, { type: 'triangle', gain: 0.18 });
    }
  }

  winnerFanfare() {
    if (!this.engine.getAudioSettings().celebrationSounds) return;
    if (!this.engine.canPlay('fanfare', 400)) return;
    const notes = [
      { f: 523.25, t: 0, d: 0.16 },
      { f: 659.25, t: 0.11, d: 0.16 },
      { f: 783.99, t: 0.22, d: 0.2 },
      { f: 1046.5, t: 0.34, d: 0.55 },
    ];
    for (const n of notes) {
      this.engine.playTone(n.f, n.d, { type: 'triangle', gain: 0.2, delay: n.t });
      this.engine.playTone(n.f * 0.5, n.d, { type: 'sine', gain: 0.11, delay: n.t });
    }
    this.applause(0.28);
  }

  applause(delay = 0) {
    if (!this.engine.getAudioSettings().celebrationSounds) return;
    for (let i = 0; i < 6; i += 1) {
      this.engine.playNoiseBurst(0.18, {
        filterFreq: 1400 + i * 240,
        gain: 0.075,
        delay: delay + i * 0.09,
      });
    }
  }

  fireworkPop() {
    if (!this.engine.getAudioSettings().celebrationSounds) return;
    if (!this.engine.canPlay('firework', 140)) return;
    this.engine.playNoiseBurst(0.25, { filterFreq: 900, gain: 0.11 });
    this.engine.playTone(1200 + Math.random() * 500, 0.14, { type: 'sine', gain: 0.05, delay: 0.04, slideTo: 600 });
  }

  plinkoPeg(rowRatio = 0) {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('plinko', 38)) return;
    const freq = 580 + rowRatio * 440;
    this.engine.playTone(freq, 0.06, { type: 'sine', gain: 0.13, slideTo: freq * 1.15 });
  }

  balloonPop() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('balloonPop', 140)) return;
    this.engine.playNoiseBurst(0.14, { filterFreq: 2600, gain: 0.24 });
    this.engine.playTone(220, 0.09, { type: 'triangle', gain: 0.18, slideTo: 70 });
  }

  diceClatter() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('dice', 70)) return;
    this.engine.playNoiseBurst(0.06, { filterFreq: 1900, gain: 0.12 });
    this.engine.playTone(340 + Math.random() * 140, 0.045, { type: 'square', gain: 0.06 });
  }

  scratchTick() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('scratch', 55)) return;
    this.engine.playNoiseBurst(0.045, { filterFreq: 3400, gain: 0.08 });
  }

  chestUnlock() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('chest', 180)) return;
    this.engine.playTone(440, 0.08, { type: 'square', gain: 0.08, slideTo: 660 });
    this.engine.playTone(587.33, 0.22, { type: 'triangle', gain: 0.16, delay: 0.09 });
    this.engine.playTone(880, 0.34, { type: 'sine', gain: 0.16, delay: 0.18 });
  }

  raceGallop() {
    if (!this.engine.getAudioSettings().gameSounds) return;
    if (!this.engine.canPlay('gallop', 95)) return;
    this.engine.playTone(210 + Math.random() * 60, 0.045, { type: 'triangle', gain: 0.09, slideTo: 120 });
  }
}
