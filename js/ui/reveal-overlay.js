/**
 * GIFT FEST! — Shared Winner Reveal Overlay
 * Supports Elimination, Non-Elimination, and Manual Confirmation selection behaviors.
 */

import { escapeHtml } from './dom.js';
import { iconSvg } from './icons.js';
import { showToast } from './toast.js';

export class RevealOverlay {
  constructor(ctx) {
    this.ctx = ctx;
    this.el = document.getElementById('reveal-overlay');
    this.activeDraw = null;
    this.onDone = null;
    this.loopTimer = null;
    this.handleKey = this.handleKey.bind(this);
  }

  isOpen() {
    return Boolean(this.el && !this.el.hidden);
  }

  show(drawResult, { fireworks = false, onDone = null } = {}) {
    if (!this.el || !drawResult) return;
    this.activeDraw = drawResult;
    this.onDone = onDone;

    const { audio, celebration, selectionEngine } = this.ctx;
    audio.sfx.winnerFanfare();
    celebration.burstConfetti(125);
    if (fireworks) {
      celebration.launchFireworks(4);
    }

    const behavior = drawResult.behavior;
    const isManual = behavior === 'manual';

    // Commit immediately for elimination / non-elimination so refresh preserves result
    if (!isManual) {
      selectionEngine.commit(drawResult, behavior === 'elimination');
    }

    const groupBadge = drawResult.participant.group
      ? `<span class="badge badge--gold">${escapeHtml(drawResult.participant.group)}</span>`
      : '';

    const actionsHtml = isManual
      ? `
        <button type="button" class="btn-chunky btn-chunky--gold" data-reveal-action="remove">
          ${iconSvg('check')} Remove &amp; Continue
        </button>
        <button type="button" class="btn-chunky btn-chunky--translucent" data-reveal-action="keep">
          ${iconSvg('refresh')} Keep in Pool
        </button>
        <button type="button" class="btn btn--danger" data-reveal-action="cancel">
          ${iconSvg('x')} Discard
        </button>
      `
      : `
        <button type="button" class="btn-chunky btn-chunky--gold btn--lg" data-reveal-action="continue">
          ${iconSvg('play')} Continue
        </button>
        <button type="button" class="btn-chunky btn-chunky--translucent" data-reveal-action="undo">
          ${iconSvg('undo')} Undo Pick
        </button>
      `;

    const slotLabel = Number.isInteger(drawResult.slotNumber)
      ? ` &bull; #${drawResult.slotNumber}`
      : '';

    this.el.innerHTML = `
      <div class="reveal-card">
        <div class="reveal-kicker">${iconSvg('trophy')} Selection #${drawResult.selectionNumber} &middot; ${escapeHtml(drawResult.modeName)}${slotLabel}</div>
        <div id="reveal-name" class="reveal-name">${escapeHtml(drawResult.displayName)}</div>
        <div class="reveal-meta">
          ${groupBadge}
          <span>${isManual
            ? 'Choose whether to remove this participant from the active pool.'
            : behavior === 'elimination'
              ? 'Removed from active pool for this session.'
              : 'Kept in active pool (non-elimination mode).'}</span>
        </div>
        <div class="reveal-actions">${actionsHtml}</div>
      </div>
    `;

    this.el.hidden = false;
    document.addEventListener('keydown', this.handleKey);

    this.el.querySelectorAll('[data-reveal-action]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleAction(btn.getAttribute('data-reveal-action')));
    });

    this.el.querySelector('.btn-chunky--gold')?.focus();

    // Auto-Loop countdown: automatically advances to next pick when enabled
    if (this.loopTimer) clearInterval(this.loopTimer);
    if (this.ctx.store.getState().settings.autoLoop && !isManual && !this.ctx.tvSync?.isTvWindow) {
      let secs = 4;
      const contBtn = this.el.querySelector('[data-reveal-action="continue"]');
      const updateBtn = () => {
        if (contBtn) contBtn.innerHTML = `${iconSvg('play')} Next in ${secs}s`;
      };
      updateBtn();
      this.loopTimer = setInterval(() => {
        secs -= 1;
        if (secs <= 0) {
          clearInterval(this.loopTimer);
          this.loopTimer = null;
          this.handleAction('continue');
        } else {
          updateBtn();
        }
      }, 1000);
    }
  }

  handleAction(action) {
    if (!this.activeDraw) return;
    const { selectionEngine, audio } = this.ctx;
    audio.sfx.click();

    if (action === 'remove') {
      selectionEngine.commit(this.activeDraw, true);
      showToast(`${this.activeDraw.participant.name} removed from active pool.`, 'success');
    } else if (action === 'keep') {
      selectionEngine.commit(this.activeDraw, false);
      showToast(`${this.activeDraw.participant.name} kept in active pool.`, 'info');
    } else if (action === 'cancel') {
      selectionEngine.cancelPending();
      showToast('Draw discarded.', 'warning');
    } else if (action === 'undo') {
      const undone = selectionEngine.undoLast();
      if (undone) {
        showToast(`Undid selection: ${undone.participantName}`, 'warning');
      }
    }

    this.ctx.tvSync?.send({ type: 'REVEAL_CLOSE' });
    this.close();
  }

  handleKey(e) {
    if (!this.isOpen()) return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      if (this.activeDraw?.behavior === 'manual' && e.key === 'Escape') {
        e.preventDefault();
        return; // Require explicit host choice in manual mode
      }
      e.preventDefault();
      if (this.activeDraw?.behavior === 'manual') {
        this.handleAction('remove');
      } else {
        this.handleAction('continue');
      }
    }
  }

  close() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    document.removeEventListener('keydown', this.handleKey);
    if (this.el) {
      this.el.hidden = true;
      this.el.innerHTML = '';
    }
    this.activeDraw = null;
    this.ctx.selectionEngine.unlock();
    const cb = this.onDone;
    this.onDone = null;
    if (typeof cb === 'function') cb();
  }
}
