/**
 * GIFT FEST! — Mode 2: Lucky Spin Wheel
 * HiDPI Canvas game-show wheel with brass pegs, adaptive slice text contrast,
 * wind-up anticipation, realistic deceleration, and exact pointer-winner alignment.
 */

import { getAnimScale } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

function normalizeAngle(rad) {
  const tau = Math.PI * 2;
  return ((rad % tau) + tau) % tau;
}

function getWheelColors() {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--wheel-colors')
    .trim();
  const list = raw ? raw.split(',').map((c) => c.trim()).filter(Boolean) : [];
  return list.length > 0 ? list : ['#8E2635', '#1D5A44', '#D9B157', '#631B26'];
}

/**
 * Picks high-contrast text color (#142620 on light/gold slices, #FFF8EC on dark slices).
 */
function contrastTextForHex(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFF8EC';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 0.54 ? '#142620' : '#FFF8EC';
}

export function mountLuckySpin(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let rotation = 0;
  let rafId = null;
  let idleRafId = null;
  let lastSliceIdx = -1;
  let spinning = false;
  let highlightedIdx = -1;
  let bulbTick = 0;

  arena.innerHTML = `
    <div class="spin-layout">
      <div class="wheel-stage" id="wheel-stage">
        <svg class="wheel-pointer" id="wheel-pointer" viewBox="0 0 48 58" aria-hidden="true">
          <circle cx="24" cy="14" r="11" fill="#142620" stroke="#E8C879" stroke-width="3"/>
          <path d="M12 16 L24 55 L36 16 Z" fill="#E8C879" stroke="#142620" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="24" cy="14" r="4.5" fill="#8E2635"/>
        </svg>
        <canvas class="wheel-canvas" id="wheel-canvas"></canvas>
        <button type="button" class="wheel-center-btn" id="wheel-center-btn" aria-label="Spin the wheel">SPIN</button>
      </div>
      <div class="spin-controls">
        <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="spin-btn">
          ${iconSvg('disc')} Spin the Wheel
        </button>
      </div>
    </div>
  `;

  const stage = arena.querySelector('#wheel-stage');
  const canvas = arena.querySelector('#wheel-canvas');
  const pointerEl = arena.querySelector('#wheel-pointer');
  const spinBtn = arena.querySelector('#spin-btn');
  const centerBtn = arena.querySelector('#wheel-center-btn');
  const c = canvas.getContext('2d');

  const drawWheel = () => {
    const size = Math.max(260, stage.clientWidth);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(size * dpr) || canvas.height !== Math.floor(size * dpr)) {
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 4;
    const rimWidth = Math.max(14, Math.round(size * 0.036));
    const wheelRadius = outerRadius - rimWidth;
    const n = pool.length;
    const slice = (Math.PI * 2) / n;
    const colors = getWheelColors();

    c.clearRect(0, 0, size, size);

    // 1. Outer solid dark mahogany/obsidian bezel ring
    c.beginPath();
    c.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    c.fillStyle = '#0D1B16';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#E8C879';
    c.stroke();

    // 2. Crisp alternating perimeter bulbs inside bezel
    const bulbCount = 24;
    const bulbRingR = outerRadius - rimWidth * 0.5;
    for (let b = 0; b < bulbCount; b += 1) {
      const ang = (Math.PI * 2 * b) / bulbCount;
      const bx = cx + Math.cos(ang) * bulbRingR;
      const by = cy + Math.sin(ang) * bulbRingR;
      const isLit = (b + bulbTick) % 2 === 0;
      c.beginPath();
      c.arc(bx, by, isLit ? 3.5 : 2.6, 0, Math.PI * 2);
      c.fillStyle = isLit ? '#F4DC98' : '#7A673B';
      c.fill();
    }

    // 3. Draw pie slices
    for (let i = 0; i < n; i += 1) {
      const start = rotation + i * slice;
      const end = start + slice;
      const sliceColor = colors[i % colors.length];
      const isWinner = i === highlightedIdx;

      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, wheelRadius, start, end);
      c.closePath();
      c.fillStyle = sliceColor;
      c.fill();

      if (isWinner) {
        c.fillStyle = 'rgba(255, 248, 236, 0.22)';
        c.fill();
      }

      c.lineWidth = isWinner ? 3.5 : n > 24 ? 1.2 : 2;
      c.strokeStyle = isWinner ? '#FFF8EC' : 'rgba(232, 200, 121, 0.72)';
      c.stroke();

      // Label with smart readability & adaptive contrast
      c.save();
      c.translate(cx, cy);
      const midAngle = start + slice / 2;
      const normMid = normalizeAngle(midAngle);
      const flipText = normMid > Math.PI / 2 && normMid < (Math.PI * 3) / 2;

      c.rotate(flipText ? midAngle + Math.PI : midAngle);
      c.textAlign = flipText ? 'left' : 'right';
      c.textBaseline = 'middle';
      c.fillStyle = contrastTextForHex(sliceColor);

      const fontSize = n > 28 ? 10 : n > 18 ? 12 : n > 10 ? 15 : 18;
      c.font = `700 ${fontSize}px 'Segoe UI', system-ui, sans-serif`;

      const rawLabel = ctx.selectionEngine.formatName(pool[i].name);
      const maxChars = n > 22 ? 12 : 16;
      const label = rawLabel.length > maxChars ? `${rawLabel.slice(0, maxChars - 1)}…` : rawLabel;
      const textDist = wheelRadius - 18;
      c.fillText(label, flipText ? -textDist : textDist, 0);
      c.restore();
    }

    // 4. Inner gold rim + metallic pegs at each slice divider
    c.beginPath();
    c.arc(cx, cy, wheelRadius, 0, Math.PI * 2);
    c.lineWidth = 3;
    c.strokeStyle = '#E8C879';
    c.stroke();

    if (n > 1) {
      for (let i = 0; i < n; i += 1) {
        const divAngle = rotation + i * slice;
        const px = cx + Math.cos(divAngle) * (wheelRadius - 4);
        const py = cy + Math.sin(divAngle) * (wheelRadius - 4);
        c.beginPath();
        c.arc(px, py, n > 24 ? 2.5 : 3.8, 0, Math.PI * 2);
        c.fillStyle = '#FFF8EC';
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = '#142620';
        c.stroke();
      }
    }

    // 5. Center decorative ring around the SPIN button
    const hubRingR = Math.max(36, Math.round(size * 0.1));
    c.beginPath();
    c.arc(cx, cy, hubRingR, 0, Math.PI * 2);
    c.fillStyle = '#142620';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#E8C879';
    c.stroke();
  };

  // Gentle ambient idle rotation & bulb chase before spin
  let lastBulbTime = 0;
  const idleLoop = (now) => {
    if (!active || spinning) return;
    if (ctx.store.getState().settings.animationIntensity !== 'reduced') {
      rotation += 0.0018;
    }
    if (now - lastBulbTime > 420) {
      lastBulbTime = now;
      bulbTick = (bulbTick + 1) % 2;
    }
    drawWheel();
    idleRafId = requestAnimationFrame(idleLoop);
  };

  const onResize = () => drawWheel();
  window.addEventListener('resize', onResize);
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(stage);
  drawWheel();
  idleRafId = requestAnimationFrame(idleLoop);

  const spin = () => {
    if (!active || spinning || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('lucky-spin');
    if (!draw.ok) return;

    spinning = true;
    highlightedIdx = -1;
    if (idleRafId) cancelAnimationFrame(idleRafId);
    spinBtn.disabled = true;
    centerBtn.disabled = true;
    ctx.audio.unlock();

    const n = draw.poolSnapshot.length;
    const slice = (Math.PI * 2) / n;
    const interiorJitter = ((randomInt(1000) / 1000) - 0.5) * 0.54 * slice;
    const targetMod = normalizeAngle(-Math.PI / 2 - (draw.poolIndex + 0.5) * slice + interiorJitter);

    const scale = getAnimScale(ctx.store);
    const windupMs = Math.max(40, Math.round(180 * scale));
    const spinMs = Math.max(450, Math.round(5400 * scale));
    const windupAngle = -0.075;

    const initialRotation = rotation;
    const afterWindupRot = initialRotation + windupAngle;
    const extraTurns = (7 + randomInt(3)) * Math.PI * 2;
    const totalDelta = extraTurns + normalizeAngle(targetMod - normalizeAngle(afterWindupRot));

    const startTime = performance.now();
    lastSliceIdx = -1;
    let lastSpinBulb = 0;

    const frame = (now) => {
      if (!active) {
        ctx.selectionEngine.cancelPending();
        return;
      }

      const elapsed = now - startTime;
      if (now - lastSpinBulb > 140) {
        lastSpinBulb = now;
        bulbTick = (bulbTick + 1) % 2;
      }

      if (elapsed < windupMs) {
        // Phase 1: Tactile wind-up pullback
        const wt = elapsed / windupMs;
        rotation = initialRotation + windupAngle * Math.sin((wt * Math.PI) / 2);
        drawWheel();
        rafId = requestAnimationFrame(frame);
        return;
      }

      // Phase 2: Fast launch & silky-smooth long deceleration
      const t = Math.min(1, (elapsed - windupMs) / spinMs);
      const eased = 1 - Math.pow(1 - t, 4.5);
      rotation = afterWindupRot + totalDelta * eased;
      drawWheel();

      const pointerAngle = normalizeAngle(-Math.PI / 2 - rotation);
      const currentSlice = Math.floor(pointerAngle / slice) % n;
      if (currentSlice !== lastSliceIdx) {
        lastSliceIdx = currentSlice;
        ctx.audio.sfx.wheelTick(1 - t);
        pointerEl.classList.add('is-ticking');
        setTimeout(() => pointerEl?.classList.remove('is-ticking'), 55);
      }

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        highlightedIdx = draw.poolIndex;
        drawWheel();
        setTimeout(() => {
          if (!active) return;
          spinning = false;
          ctx.revealOverlay.show(draw, {
            fireworks: false,
            onDone: onRoundComplete,
          });
        }, Math.max(90, Math.round(420 * scale)));
      }
    };

    rafId = requestAnimationFrame(frame);
  };

  spinBtn.addEventListener('click', spin);
  centerBtn.addEventListener('click', spin);

  return {
    primaryAction: spin,
    cleanup: () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (idleRafId) cancelAnimationFrame(idleRafId);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
    },
  };
}
