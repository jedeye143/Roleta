/**
 * GIFT FEST! — Mode 9: Lucky Dice
 * Two oversized party dice tumble across the felt table and lock in the fair CSPRNG winner.
 */

import { getAnimScale, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { randomInt } from '../core/crypto-random.js';

// 3x3 pip patterns for faces 1..6
const PIP_FACES = {
  1: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  2: [1, 0, 0, 0, 0, 0, 0, 0, 1],
  3: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  4: [1, 0, 1, 0, 0, 0, 1, 0, 1],
  5: [1, 0, 1, 0, 1, 0, 1, 0, 1],
  6: [1, 0, 1, 1, 0, 1, 1, 0, 1],
};

function renderDieFace(cubeEl, value) {
  const pattern = PIP_FACES[value] || PIP_FACES[1];
  const pips = cubeEl.querySelectorAll('.die-pip');
  pips.forEach((pip, idx) => pip.classList.toggle('is-on', pattern[idx] === 1));
}

export function mountDiceRoll(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let rolling = false;

  const pipsHtml = Array.from({ length: 9 }, () => '<span class="die-pip"></span>').join('');

  arena.innerHTML = `
    <div class="dice-wrap">
      <div class="dice-table">
        <div class="dice-tray">
          <div class="die-cube" id="die-1" aria-label="First die">${pipsHtml}</div>
          <div class="die-cube die-cube--crimson" id="die-2" aria-label="Second die">${pipsHtml}</div>
        </div>
        <div class="dice-readout" id="dice-readout">${pool.length} Guests Ready &bull; Roll to Pick</div>
      </div>

      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="dice-roll-btn">
        ${iconSvg('dice')} Roll the Dice!
      </button>
    </div>
  `;

  const die1 = arena.querySelector('#die-1');
  const die2 = arena.querySelector('#die-2');
  const readout = arena.querySelector('#dice-readout');
  const rollBtn = arena.querySelector('#dice-roll-btn');

  renderDieFace(die1, 6);
  renderDieFace(die2, 6);

  const roll = async () => {
    if (!active || rolling || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('dice-roll');
    if (!draw.ok) return;

    rolling = true;
    rollBtn.disabled = true;
    ctx.audio.unlock();

    die1.classList.add('is-rolling');
    die2.classList.add('is-rolling');
    readout.textContent = 'Rolling the dice…';

    const scale = getAnimScale(ctx.store);
    const steps = 12;
    for (let i = 0; i < steps; i += 1) {
      if (!active) {
        ctx.selectionEngine.cancelPending();
        return;
      }
      renderDieFace(die1, 1 + randomInt(6));
      renderDieFace(die2, 1 + randomInt(6));
      ctx.audio.sfx.diceClatter();
      await wait(Math.max(35, Math.round((85 + i * 14) * scale)));
    }

    if (!active) {
      ctx.selectionEngine.cancelPending();
      return;
    }

    const f1 = 1 + (draw.poolIndex % 6);
    const f2 = 1 + (randomInt(6));
    renderDieFace(die1, f1);
    renderDieFace(die2, f2);
    die1.classList.remove('is-rolling');
    die2.classList.remove('is-rolling');
    ctx.audio.sfx.slotLock(1);

    readout.textContent = `Rolled ${f1} + ${f2} = ${f1 + f2}!`;
    await wait(Math.max(120, Math.round(420 * scale)));
    if (!active) return;

    rolling = false;
    ctx.revealOverlay.show(draw, {
      fireworks: false,
      onDone: onRoundComplete,
    });
  };

  rollBtn.addEventListener('click', roll);

  return {
    primaryAction: roll,
    cleanup: () => {
      active = false;
      if (rolling) ctx.selectionEngine.cancelPending();
    },
  };
}
