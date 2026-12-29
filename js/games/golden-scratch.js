/**
 * GIFT FEST! — Mode 10: Scratch & Win
 * Interactive gold-foil scratch ticket. Draws fairly on first scratch stroke or button click.
 */

import { getAnimScale, escapeHtml, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';

export function mountGoldenScratch(arena, { ctx, onRoundComplete }) {
  let active = true;
  let currentDraw = null;
  let revealed = false;
  let scratching = false;
  let strokeCount = 0;

  arena.innerHTML = `
    <div class="scratch-wrap">
      <div class="scratch-ticket">
        <div class="scratch-ticket__head">
          <span class="scratch-ticket__brand">Golden Scratch Card</span>
          <span class="scratch-ticket__tag">INSTANT WIN</span>
        </div>
        <div class="scratch-ticket__body">
          <div class="scratch-instruction" id="scratch-hint">Drag across the gold foil below to scratch, or click Reveal Ticket!</div>
          <div class="scratch-pad" id="scratch-pad">
            <div class="scratch-secret">
              <div class="scratch-secret__label">Lucky Winner</div>
              <div class="scratch-secret__name" id="scratch-winner-name">? ? ?</div>
            </div>
            <canvas class="scratch-canvas" id="scratch-canvas" width="600" height="170"></canvas>
          </div>
        </div>
      </div>

      <div class="scratch-controls">
        <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="scratch-reveal-btn">
          ${iconSvg('ticket')} Reveal Ticket
        </button>
      </div>
    </div>
  `;

  const canvas = arena.querySelector('#scratch-canvas');
  const pad = arena.querySelector('#scratch-pad');
  const winnerEl = arena.querySelector('#scratch-winner-name');
  const revealBtn = arena.querySelector('#scratch-reveal-btn');
  const c = canvas.getContext('2d');

  // Paint solid gold foil surface with subtle cross-hatch pattern (zero gradients)
  const paintFoil = () => {
    const W = canvas.width;
    const H = canvas.height;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#E8C879';
    c.fillRect(0, 0, W, H);

    c.strokeStyle = 'rgba(140, 106, 38, 0.25)';
    c.lineWidth = 2;
    for (let x = -H; x < W + H; x += 24) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + H, H);
      c.stroke();
    }

    c.fillStyle = '#142620';
    c.font = '800 22px "Segoe UI", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('SCRATCH HERE TO REVEAL', W / 2, H / 2);
  };

  paintFoil();

  const ensureDrawn = () => {
    if (currentDraw) return true;
    const draw = ctx.selectionEngine.draw('golden-scratch');
    if (!draw.ok) return false;
    currentDraw = draw;
    winnerEl.innerHTML = escapeHtml(draw.displayName);
    ctx.audio.unlock();
    return true;
  };

  const finishReveal = async () => {
    if (!active || revealed || !currentDraw) return;
    revealed = true;
    revealBtn.disabled = true;
    canvas.style.transition = `opacity ${Math.max(120, Math.round(280 * getAnimScale(ctx.store)))}ms ease`;
    canvas.style.opacity = '0';
    ctx.audio.sfx.envelopeOpen();

    await wait(Math.max(150, Math.round(480 * getAnimScale(ctx.store))));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    ctx.revealOverlay.show(currentDraw, {
      fireworks: false,
      onDone: onRoundComplete,
    });
  };

  const scratchAt = (clientX, clientY) => {
    if (!active || revealed) return;
    if (!ensureDrawn()) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.arc(x, y, 28, 0, Math.PI * 2);
    c.fill();
    ctx.audio.sfx.scratchTick();

    strokeCount += 1;
    if (strokeCount % 10 === 0) {
      // Sample alpha channel sparsely to detect ~42% cleared
      const pixels = c.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const totalSamples = Math.floor(pixels.length / 64);
      for (let i = 3; i < pixels.length; i += 64) {
        if (pixels[i] < 128) cleared += 1;
      }
      if (cleared / totalSamples >= 0.42) {
        finishReveal();
      }
    }
  };

  const onPointerDown = (e) => {
    scratching = true;
    scratchAt(e.clientX, e.clientY);
  };
  const onPointerMove = (e) => {
    if (!scratching) return;
    scratchAt(e.clientX, e.clientY);
  };
  const onPointerUp = () => {
    scratching = false;
  };

  pad.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const instantReveal = () => {
    if (!active || revealed) return;
    if (!ensureDrawn()) return;
    finishReveal();
  };

  revealBtn.addEventListener('click', instantReveal);

  return {
    primaryAction: instantReveal,
    cleanup: () => {
      active = false;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (currentDraw && !revealed) {
        ctx.selectionEngine.cancelPending();
      }
    },
  };
}
