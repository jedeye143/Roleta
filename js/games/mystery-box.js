/**
 * GIFT FEST! — Mode 1: Mystery Gift Box (Signature Mode)
 * Displays one 3D wrapped present per remaining participant with persistent slot numbers.
 * Once a box number (e.g. #2) is picked, that number is gone and never reused in the session.
 */

import { getAnimScale, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

export function mountMysteryBox(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  const slotNumbers = ctx.store.getAvailableSlotNumbers('mystery-box', pool.length);

  arena.innerHTML = `
    <div class="mystery-box-wrap">
      <div class="mystery-box-prompt">
        Choose any wrapped mystery gift box to unwrap the next lucky name!
      </div>
      <div class="gift-grid" id="gift-grid">
        ${slotNumbers.map((slotNum) => `
          <button type="button" class="gift-box-btn" data-variant="${(slotNum - 1) % 8}" data-slot-num="${slotNum}" aria-label="Mystery Gift Box ${slotNum}">
            <span class="gift-shadow"></span>
            <span class="gift-glow"></span>
            <span class="gift-lid"><span class="gift-bow"></span></span>
            <span class="gift-body"><span class="gift-number">${slotNum}</span></span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="box-random-btn">
        ${iconSvg('gift')} Pick Random Box
      </button>
    </div>
  `;

  const buttons = Array.from(arena.querySelectorAll('.gift-box-btn'));
  const randomBtn = arena.querySelector('#box-random-btn');

  const openBox = async (btn) => {
    if (!active || ctx.selectionEngine.isLocked()) return;
    const slotNumber = parseInt(btn.getAttribute('data-slot-num'), 10);
    const draw = ctx.selectionEngine.draw('mystery-box', { slotNumber });
    if (!draw.ok) return;

    buttons.forEach((b) => { b.disabled = true; });
    if (randomBtn) randomBtn.disabled = true;
    const scale = getAnimScale(ctx.store);

    ctx.audio.unlock();
    ctx.audio.sfx.click();
    btn.classList.add('is-shaking');
    await wait(Math.max(80, Math.round(620 * scale)));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    btn.classList.remove('is-shaking');
    btn.classList.add('is-opening');
    ctx.audio.sfx.boxOpen();

    await wait(Math.max(90, Math.round(520 * scale)));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    btn.classList.remove('is-opening');
    btn.classList.add('is-opened');

    ctx.revealOverlay.show(draw, {
      fireworks: false,
      onDone: onRoundComplete,
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => openBox(btn));
  });

  randomBtn?.addEventListener('click', () => {
    if (buttons.length > 0) openBox(buttons[randomInt(buttons.length)]);
  });

  return {
    primaryAction: () => {
      if (buttons.length > 0) openBox(buttons[randomInt(buttons.length)]);
    },
    cleanup: () => {
      active = false;
    },
  };
}
