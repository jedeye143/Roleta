/**
 * GIFT FEST! — Mode 11: Treasure Vault
 * Persistent numbered treasure chests; unlocking a chest reveals the fair CSPRNG winner.
 */

import { getAnimScale, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

export function mountTreasureChest(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  const slotNumbers = ctx.store.getAvailableSlotNumbers('treasure-chest', pool.length);

  arena.innerHTML = `
    <div class="chest-wrap">
      <div class="mystery-box-prompt">Pick any locked treasure chest to pop the padlock and claim the winner!</div>
      <div class="chest-grid">
        ${slotNumbers.map((slotNum) => `
          <button type="button" class="chest-btn" data-cvariant="${(slotNum - 1) % 5}" data-slot-num="${slotNum}" aria-label="Treasure Chest ${slotNum}">
            <span class="chest-shadow"></span>
            <span class="chest-lid"></span>
            <span class="chest-base"><span class="chest-lock">${slotNum}</span></span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="chest-random-btn">
        ${iconSvg('chest')} Unlock Random Chest
      </button>
    </div>
  `;

  const buttons = Array.from(arena.querySelectorAll('.chest-btn'));
  const randomBtn = arena.querySelector('#chest-random-btn');

  const openChest = async (btn) => {
    if (!active || ctx.selectionEngine.isLocked()) return;
    const slotNumber = parseInt(btn.getAttribute('data-slot-num'), 10);
    const draw = ctx.selectionEngine.draw('treasure-chest', { slotNumber });
    if (!draw.ok) return;

    buttons.forEach((b) => { b.disabled = true; });
    if (randomBtn) randomBtn.disabled = true;
    const scale = getAnimScale(ctx.store);

    ctx.audio.unlock();
    ctx.audio.sfx.click();
    btn.classList.add('is-shaking');
    await wait(Math.max(80, Math.round(500 * scale)));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    btn.classList.remove('is-shaking');
    btn.classList.add('is-opening');
    ctx.audio.sfx.chestUnlock();

    await wait(Math.max(100, Math.round(460 * scale)));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    ctx.revealOverlay.show(draw, {
      fireworks: false,
      onDone: onRoundComplete,
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => openChest(btn));
  });

  randomBtn?.addEventListener('click', () => {
    if (buttons.length > 0) openChest(buttons[randomInt(buttons.length)]);
  });

  return {
    primaryAction: () => {
      if (buttons.length > 0) openChest(buttons[randomInt(buttons.length)]);
    },
    cleanup: () => {
      active = false;
    },
  };
}
