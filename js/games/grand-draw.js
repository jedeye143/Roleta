/**
 * GIFT FEST! — Mode 6: Grand Draw (Game-Show Stage)
 * Live participant wall, dramatic 3-2-1 countdown, rapid decelerating drum, fireworks finale.
 */

import { getAnimScale, escapeHtml, wait } from '../ui/dom.js';
import { randomInt } from '../core/crypto-random.js';

export function mountGrandDraw(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let running = false;

  arena.innerHTML = `
    <div class="grand-draw-wrap">
      <div class="grand-spotlight">
        <div class="grand-topbar">
          <span class="grand-topbar__brand"><span class="grand-live-dot" aria-hidden="true"></span> Grand Draw Stage</span>
          <span class="grand-status" id="grand-status">Ready &middot; ${pool.length} Contenders</span>
        </div>
        <div class="grand-stage-box">
          <div class="grand-display-name" id="grand-display">${pool.length} Contenders Ready</div>
        </div>
      </div>

      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="grand-start-btn">
        Start Grand Draw
      </button>

      <div class="grand-pool" id="grand-pool" aria-label="Remaining contenders">
        ${pool.map((p, idx) => `
          <span class="grand-chip" data-chip-idx="${idx}" title="${escapeHtml(p.name)}">
            <span class="grand-chip__num">${String(idx + 1).padStart(2, '0')}</span>
            <span class="grand-chip__name">${escapeHtml(ctx.selectionEngine.formatName(p.name))}</span>
          </span>
        `).join('')}
      </div>
    </div>
  `;

  const statusEl = arena.querySelector('#grand-status');
  const displayEl = arena.querySelector('#grand-display');
  const startBtn = arena.querySelector('#grand-start-btn');
  const chips = Array.from(arena.querySelectorAll('.grand-chip'));

  const highlightChip = (idx) => {
    chips.forEach((chip, i) => chip.classList.toggle('is-active', i === idx));
  };

  const runDraw = async () => {
    if (!active || running || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('grand-draw');
    if (!draw.ok) return;

    running = true;
    startBtn.disabled = true;
    ctx.audio.unlock();
    const scale = getAnimScale(ctx.store);

    // Phase 1: 3-2-1 Countdown
    for (const num of [3, 2, 1]) {
      if (!active) { ctx.selectionEngine.cancelPending(); return; }
      statusEl.textContent = 'Get Ready…';
      displayEl.className = 'grand-countdown';
      displayEl.textContent = String(num);
      ctx.audio.sfx.countdownBeep(false);
      await wait(Math.max(110, Math.round(720 * scale)));
    }
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    ctx.audio.sfx.countdownBeep(true);
    statusEl.textContent = 'Drawing Random Winner…';
    displayEl.className = 'grand-display-name';

    // Phase 2: Rapid cycling drum slowing progressively toward the CSPRNG winner
    const totalSteps = pool.length === 1 ? 4 : Math.max(22, Math.min(34, pool.length * 2 + 10));
    let lastIdx = -1;

    for (let step = 0; step < totalSteps; step += 1) {
      if (!active) { ctx.selectionEngine.cancelPending(); return; }
      const isFinal = step === totalSteps - 1;
      let idx = draw.poolIndex;
      if (!isFinal && pool.length > 1) {
        do {
          idx = randomInt(pool.length);
        } while (idx === lastIdx);
      }
      lastIdx = idx;

      displayEl.textContent = ctx.selectionEngine.formatName(pool[idx].name);
      highlightChip(idx);
      const progress = step / totalSteps;
      ctx.audio.sfx.wheelTick(progress);

      const delay = Math.round((50 + Math.pow(progress, 2.6) * 290) * scale);
      await wait(Math.max(30, delay));
    }

    displayEl.classList.add('is-locked');
    statusEl.textContent = '★ Winner Selected! ★';
    await wait(Math.max(120, Math.round(480 * scale)));
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    running = false;
    ctx.revealOverlay.show(draw, {
      fireworks: true,
      onDone: onRoundComplete,
    });
  };

  startBtn.addEventListener('click', runDraw);

  return {
    primaryAction: runDraw,
    cleanup: () => {
      active = false;
      if (running) ctx.selectionEngine.cancelPending();
    },
  };
}
