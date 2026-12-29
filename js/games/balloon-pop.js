/**
 * GIFT FEST! — Mode 8: Balloon Pop
 * Vibrant floating party balloons with persistent slot numbers.
 * Popping any balloon triggers a burst-shard animation and reveals the winner's name tag in place!
 */

import { getAnimScale, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

export function mountBalloonPop(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  const slotNumbers = ctx.store.getAvailableSlotNumbers('balloon-pop', pool.length);

  const shardsHtml = Array.from({ length: 8 }, (_, i) => `<span class="balloon-shard balloon-shard--${i}"></span>`).join('');

  arena.innerHTML = `
    <div class="balloon-wrap">
      <div class="mystery-box-prompt">Click any floating party balloon to pop it and reveal the winner!</div>
      <div class="balloon-grid">
        ${slotNumbers.map((slotNum) => `
          <button type="button" class="balloon-btn" data-bcolor="${(slotNum - 1) % 8}" data-slot-num="${slotNum}" aria-label="Balloon ${slotNum}">
            <span class="balloon-body"><span class="balloon-num">${slotNum}</span></span>
            <span class="balloon-knot"></span>
            <span class="balloon-string"></span>
            <span class="balloon-shards" aria-hidden="true">${shardsHtml}</span>
            <span class="balloon-name-tag"></span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="balloon-random-btn">
        ${iconSvg('balloon')} Pop Random Balloon
      </button>
    </div>
  `;

  const buttons = Array.from(arena.querySelectorAll('.balloon-btn'));
  const randomBtn = arena.querySelector('#balloon-random-btn');

  const popBalloon = async (btn) => {
    if (!active || ctx.selectionEngine.isLocked()) return;
    const slotNumber = parseInt(btn.getAttribute('data-slot-num'), 10);
    const draw = ctx.selectionEngine.draw('balloon-pop', { slotNumber });
    if (!draw.ok) return;

    buttons.forEach((b) => { b.disabled = true; });
    if (randomBtn) randomBtn.disabled = true;
    const scale = getAnimScale(ctx.store);

    ctx.audio.unlock();
    ctx.audio.sfx.click();
    btn.classList.add('is-inflating');
    await wait(Math.max(40, Math.round(140 * scale)));
    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    // POP! Burst shards + reveal winner name tag right where the balloon was
    btn.classList.remove('is-inflating');
    const tagEl = btn.querySelector('.balloon-name-tag');
    if (tagEl) tagEl.textContent = draw.displayName;
    btn.classList.add('is-popping');
    ctx.audio.sfx.balloonPop();

    await wait(Math.max(160, Math.round(760 * scale)));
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
    btn.addEventListener('click', () => popBalloon(btn));
  });

  randomBtn?.addEventListener('click', () => {
    if (buttons.length > 0) popBalloon(buttons[randomInt(buttons.length)]);
  });

  return {
    primaryAction: () => {
      if (buttons.length > 0) popBalloon(buttons[randomInt(buttons.length)]);
    },
    cleanup: () => {
      active = false;
    },
  };
}
