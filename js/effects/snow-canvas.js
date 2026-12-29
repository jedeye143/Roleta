/**
 * GIFT FEST! — Ambient Snowfall & Drifting Sparkles Canvas
 */

export class SnowCanvas {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {import('../core/store.js').AppStore} store
   */
  constructor(canvas, store) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.store = store;
    this.flakes = [];
    this.sparkles = [];
    this.rafId = null;
    this.width = 0;
    this.height = 0;
    this.colors = { snow: '#FFF8EC', sparkle: '#E8C879' };

    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);

    window.addEventListener('resize', this.handleResize);
    this.store.subscribe((_s, type) => {
      if (type === 'settings' || type === 'import' || type === 'reset') {
        this.refreshThemeColors();
        this.seedParticles();
      }
    });

    this.handleResize();
    this.refreshThemeColors();
    this.seedParticles();
    this.start();
  }

  refreshThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    this.colors.snow = styles.getPropertyValue('--snow-color').trim() || '#FFF8EC';
    this.colors.sparkle = styles.getPropertyValue('--sparkle-color').trim() || '#E8C879';
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  seedParticles() {
    const intensity = this.store.getState().settings.animationIntensity;
    if (intensity === 'reduced') {
      this.flakes = [];
      this.sparkles = [];
      this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }

    const density = intensity === 'high' ? 1.45 : 0.9;
    const flakeCount = Math.min(90, Math.floor((this.width / 22) * density));
    const sparkleCount = Math.min(28, Math.floor((this.width / 68) * density));

    this.flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1 + Math.random() * 2.6,
      vy: 0.35 + Math.random() * 0.95,
      vx: (Math.random() - 0.5) * 0.4,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.45,
    }));

    this.sparkles = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      size: 2 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025,
    }));
  }

  start() {
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(this.loop);
  }

  loop() {
    this.rafId = requestAnimationFrame(this.loop);
    if (this.flakes.length === 0 && this.sparkles.length === 0) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.fillStyle = this.colors.snow;
    for (const f of this.flakes) {
      f.wobble += 0.012;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.wobble) * 0.25;
      if (f.y > this.height + 6) {
        f.y = -6;
        f.x = Math.random() * this.width;
      }
      if (f.x < -8) f.x = this.width + 8;
      if (f.x > this.width + 8) f.x = -8;

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = this.colors.sparkle;
    for (const s of this.sparkles) {
      s.phase += s.speed;
      const pulse = 0.2 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(s.phase), 2);
      ctx.globalAlpha = pulse * 0.7;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.65 + pulse * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
