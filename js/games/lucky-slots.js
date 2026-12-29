/**
 * GIFT FEST! — Mode 3: Holiday Lucky Slots
 * Three animated reels spin rapidly and lock in sequence on the fair random winner.
 */

import { getAnimScale, escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { shuffle } from '../core/crypto-random.js';

const CELL_HEIGHT = 76;

export function mountLuckySlots(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let spinning = false;
  const timers = [];

  const initialLabel = (idx) => escapeHtml(ctx.selectionEngine.formatName(pool[idx % pool.length].name));

  arena.innerHTML = `
    <div class="slots-wrap">
      <div class="slot-stage">
        <div class="slot-cabinet">
          <div class="slot-marquee">
            <span class="slot-bulbs" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>Holiday Lucky Slots</span>
            <span class="slot-bulbs" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <div class="slot-reels-frame">
            <div class="slot-payline" aria-hidden="true"></div>
            ${[0, 1, 2].map((r) => `
              <div class="slot-reel" id="slot-reel-${r}">
                <div class="slot-strip" id="slot-strip-${r}" style="transform: translateY(0px)">
                  <div class="slot-cell">${initialLabel(r)}</div>
                  <div class="slot-cell" style="color:var(--accent-primary)">${pool.length === 1 ? initialLabel(0) : 'READY'}</div>
                  <div class="slot-cell">${initialLabel(r + 1)}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="slot-controls">
            <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="slots-spin-btn">
              ${iconSvg('layers')} Pull the Lever
            </button>
          </div>
        </div>
        <button type="button" class="slot-lever" id="slot-lever-btn" title="Pull lever to spin" aria-label="Pull slot lever">
          <span class="slot-lever__arm"><span class="slot-lever__knob"></span></span>
          <span class="slot-lever__base"></span>
        </button>
      </div>
    </div>
  `;

  const spinBtn = arena.querySelector('#slots-spin-btn');
  const leverBtn = arena.querySelector('#slot-lever-btn');

  const buildStrip = (winnerName, extraCount) => {
    const fillers = [];
    while (fillers.length < extraCount) {
      for (const p of shuffle(pool)) {
        if (fillers.length < extraCount) {
          fillers.push(ctx.selectionEngine.formatName(p.name));
        }
      }
    }
    const bottomFiller = ctx.selectionEngine.formatName(pool[0].name);
    const items = [...fillers, winnerName, bottomFiller];
    return {
      html: items.map((label, idx) =>
        `<div class="slot-cell${idx === items.length - 2 ? ' slot-cell--winner' : ''}">${escapeHtml(label)}</div>`,
      ).join(''),
      stopOffset: -((items.length - 3) * CELL_HEIGHT), // Places winner row at center (row index 1 of 3 visible)
    };
  };

  const spin = () => {
    if (!active || spinning || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('lucky-slots');
    if (!draw.ok) return;

    spinning = true;
    spinBtn.disabled = true;
    if (leverBtn) {
      leverBtn.disabled = true;
      leverBtn.classList.add('is-pulled');
      setTimeout(() => leverBtn?.classList.remove('is-pulled'), 420);
    }
    ctx.audio.unlock();

    const scale = getAnimScale(ctx.store);
    const winnerLabel = draw.displayName;
    const tickInterval = setInterval(() => {
      if (active) ctx.audio.sfx.slotSpinTick();
    }, 95);
    timers.push(tickInterval);

    const stopDurations = [1500, 2350, 3250].map((ms) => Math.max(220, Math.round(ms * scale)));

    [0, 1, 2].forEach((rIdx) => {
      const reelEl = arena.querySelector(`#slot-reel-${rIdx}`);
      const stripEl = arena.querySelector(`#slot-strip-${rIdx}`);
      reelEl.classList.remove('is-locked');

      const { html, stopOffset } = buildStrip(winnerLabel, 18 + rIdx * 8);
      stripEl.style.transition = 'none';
      stripEl.style.transform = 'translateY(0px)';
      stripEl.innerHTML = html;
      // Force reflow before applying transition
      void stripEl.offsetHeight;

      stripEl.style.transition = `transform ${stopDurations[rIdx]}ms cubic-bezier(0.14, 0.85, 0.25, 1)`;
      stripEl.style.transform = `translateY(${stopOffset}px)`;

      const stopTimer = setTimeout(() => {
        if (!active) return;
        reelEl.classList.add('is-locked');
        ctx.audio.sfx.slotLock(rIdx);
        if (rIdx === 2) {
          clearInterval(tickInterval);
          const endTimer = setTimeout(() => {
            if (!active) return;
            spinning = false;
            ctx.revealOverlay.show(draw, {
              fireworks: false,
              onDone: onRoundComplete,
            });
          }, Math.max(120, Math.round(450 * scale)));
          timers.push(endTimer);
        }
      }, stopDurations[rIdx]);
      timers.push(stopTimer);
    });
  };

  spinBtn.addEventListener('click', spin);
  leverBtn?.addEventListener('click', spin);

  return {
    primaryAction: spin,
    cleanup: () => {
      active = false;
      for (const t of timers) {
        clearTimeout(t);
        clearInterval(t);
      }
      if (spinning) ctx.selectionEngine.cancelPending();
    },
  };
}
