/**
 * GIFT FEST! — Mode 5: Mystery Envelope
 * Luxury wax-sealed envelopes with persistent slot numbers and customizable styles.
 */

import { getAnimScale, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

const STYLE_CYCLE = ['crimson', 'emerald', 'navy', 'gold', 'plum', 'teal', 'coral', 'ivory'];
const STYLE_OPTIONS = [
  { id: 'mixed', label: 'Colorful Mix' },
  { id: 'crimson', label: 'Crimson Gold' },
  { id: 'emerald', label: 'Emerald Foil' },
  { id: 'navy', label: 'Royal Blue' },
  { id: 'gold', label: 'Amber Gold' },
  { id: 'plum', label: 'Royal Plum' },
  { id: 'ivory', label: 'Ivory Seal' },
];

export function mountMysteryEnvelope(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let stylePref = ctx.store.getState().settings.envelopeStyle || 'mixed';
  const slotNumbers = ctx.store.getAvailableSlotNumbers('mystery-envelope', pool.length);

  const getEnvStyle = (slotNum) => (stylePref === 'mixed' ? STYLE_CYCLE[(slotNum - 1) % STYLE_CYCLE.length] : stylePref);

  arena.innerHTML = `
    <div class="envelope-wrap">
      <div class="mystery-box-prompt">Select any sealed envelope to unveil the lucky participant!</div>
      <div class="envelope-style-bar" role="group" aria-label="Envelope style">
        ${STYLE_OPTIONS.map((opt) => `
          <button type="button" class="stage-pill${stylePref === opt.id ? ' is-active' : ''}" data-env-opt="${opt.id}">
            ${opt.label}
          </button>
        `).join('')}
      </div>
      <div class="envelope-grid" id="env-grid">
        ${slotNumbers.map((slotNum) => `
          <button type="button" class="envelope-btn" data-env-style="${getEnvStyle(slotNum)}" data-slot-num="${slotNum}" aria-label="Mystery Envelope ${slotNum}">
            <span class="env-back"></span>
            <span class="env-card">★ OPEN ME ★</span>
            <span class="env-pocket"></span>
            <span class="env-flap"></span>
            <span class="env-seal">${slotNum}</span>
          </button>
        `).join('')}
      </div>
      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="env-random-btn">
        ${iconSvg('mail')} Pick Random Envelope
      </button>
    </div>
  `;

  const buttons = Array.from(arena.querySelectorAll('.envelope-btn'));
  const randomBtn = arena.querySelector('#env-random-btn');

  arena.querySelectorAll('[data-env-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ctx.selectionEngine.isLocked()) return;
      stylePref = btn.getAttribute('data-env-opt');
      ctx.store.updateSettings({ envelopeStyle: stylePref });
      ctx.audio.sfx.click();
      arena.querySelectorAll('[data-env-opt]').forEach((p) => p.classList.toggle('is-active', p === btn));
      buttons.forEach((b) => {
        const sNum = parseInt(b.getAttribute('data-slot-num'), 10);
        b.setAttribute('data-env-style', getEnvStyle(sNum));
      });
    });
  });

  const openEnvelope = async (btn) => {
    if (!active || ctx.selectionEngine.isLocked()) return;
    const slotNumber = parseInt(btn.getAttribute('data-slot-num'), 10);
    const draw = ctx.selectionEngine.draw('mystery-envelope', { slotNumber });
    if (!draw.ok) return;

    buttons.forEach((b) => { b.disabled = true; });
    if (randomBtn) randomBtn.disabled = true;
    ctx.audio.unlock();
    ctx.audio.sfx.envelopeOpen();
    btn.classList.add('is-opening');
    const cardEl = btn.querySelector('.env-card');
    if (cardEl) cardEl.textContent = draw.displayName;

    await wait(Math.max(180, Math.round(860 * getAnimScale(ctx.store))));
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
    btn.addEventListener('click', () => openEnvelope(btn));
  });

  randomBtn?.addEventListener('click', () => {
    if (buttons.length > 0) openEnvelope(buttons[randomInt(buttons.length)]);
  });

  return {
    primaryAction: () => {
      if (buttons.length > 0) openEnvelope(buttons[randomInt(buttons.length)]);
    },
    cleanup: () => {
      active = false;
    },
  };
}
