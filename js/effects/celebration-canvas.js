/**
 * GIFT FEST! — Confetti & Fireworks Celebration Canvas
 */

export class CelebrationCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../core/store.js').AppStore} store
   * @param {import('../audio/audio-engine.js').AudioEngine} audio
   */
  constructor(canvas, store, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.audio = audio;
    this.particles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;

    this.handleResize = this.handleResize.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getPalette() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue('--confetti-colors')
      .trim();
    const list = raw ? raw.split(',').map((c) => c.trim()).filter(Boolean) : [];
    return list.length > 0 ? list : ['#E8C879', '#8E2635', '#FFF8EC', '#2A6B53'];
  }

  isEnabled() {
    const s = this.store.getState().settings;
    return s.confettiEnabled && s.animationIntensity !== 'reduced';
  }

  burstConfetti(count = 110) {
    if (!this.isEnabled()) return;
    const palette = this.getPalette();
    const origins = [
      { x: this.width * 0.2, y: this.height * 0.42 },
      { x: this.width * 0.5, y: this.height * 0.3 },
      { x: this.width * 0.8, y: this.height * 0.42 },
    ];

    for (let i = 0; i < count; i += 1) {
      const origin = origins[i % origins.length];
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 11;
      this.particles.push({
        kind: 'confetti',
        x: origin.x + (Math.random() - 0.5) * 40,
        y: origin.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.28,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: 0.004 + Math.random() * 0.005,
        gravity: 0.22,
      });
    }
    this.ensureLoop();
  }

  launchFireworks(salvos = 4) {
    if (!this.isEnabled()) return;
    const palette = this.getPalette();
    for (let s = 0; s < salvos; s += 1) {
      setTimeout(() => {
        if (!this.isEnabled()) return;
        const cx = this.width * (0.18 + Math.random() * 0.64);
        const cy = this.height * (0.18 + Math.random() * 0.36);
        this.audio?.sfx?.fireworkPop();
        const sparks = 46;
        for (let i = 0; i < sparks; i += 1) {
          const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.1;
          const speed = 2.4 + Math.random() * 5.8;
          this.particles.push({
            kind: 'spark',
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 2 + Math.random() * 2.5,
            color: palette[Math.floor(Math.random() * palette.length)],
            life: 1,
            decay: 0.012 + Math.random() * 0.012,
            gravity: 0.075,
          });
        }
        this.ensureLoop();
      }, s * 360);
    }
  }

  ensureLoop() {
    if (!this.rafId) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  tick() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > this.height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.kind === 'confetti') {
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.rafId = null;
    }
  }

  clear() {
    this.particles = [];
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
