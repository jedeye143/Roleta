/**
 * GIFT FEST! — Shared Game Presentation Stage Controller
 * Renders the HUD, mode switcher, empty/final celebration screens, and hosts each active game mode.
 */

import { GAME_MODES } from '../core/constants.js';
import { parseParticipantText } from '../core/data-io.js';
import { escapeHtml, formatTime } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';

import { mountMysteryBox } from './mystery-box.js';
import { mountLuckySpin } from './lucky-spin.js';
import { mountLuckySlots } from './lucky-slots.js';
import { mountGiftGrabber } from './gift-grabber.js';
import { mountMysteryEnvelope } from './mystery-envelope.js';
import { mountGrandDraw } from './grand-draw.js';
import { mountPrizeDrop } from './prize-drop.js';
import { mountBalloonPop } from './balloon-pop.js';
import { mountDiceRoll } from './dice-roll.js';
import { mountGoldenScratch } from './golden-scratch.js';
import { mountTreasureChest } from './treasure-chest.js';
import { mountHorseRace } from './horse-race.js';

const MODE_MOUNTS = {
  'mystery-box': mountMysteryBox,
  'lucky-spin': mountLuckySpin,
  'lucky-slots': mountLuckySlots,
  'gift-grabber': mountGiftGrabber,
  'mystery-envelope': mountMysteryEnvelope,
  'grand-draw': mountGrandDraw,
  'prize-drop': mountPrizeDrop,
  'balloon-pop': mountBalloonPop,
  'dice-roll': mountDiceRoll,
  'golden-scratch': mountGoldenScratch,
  'treasure-chest': mountTreasureChest,
  'horse-race': mountHorseRace,
};

export class GameStageController {
  constructor(ctx) {
    this.ctx = ctx;
    this.cleanupFn = null;
    this.primaryActionFn = null;
    this.container = null;
    this.historyScope = 'mode'; // 'mode' | 'session'
    this.showHistory = true;
    this.showGuests = false;
    this.selectedHistoryIds = new Set();
    this.autoLoopTimer = null;
  }

  destroy() {
    if (this.autoLoopTimer) {
      clearTimeout(this.autoLoopTimer);
      this.autoLoopTimer = null;
    }
    if (typeof this.cleanupFn === 'function') {
      this.cleanupFn();
      this.cleanupFn = null;
    }
    this.primaryActionFn = null;
    this.ctx.selectionEngine.unlock();
  }

  triggerPrimaryAction() {
    if (this.ctx.selectionEngine.isLocked()) return;
    if (typeof this.primaryActionFn === 'function') {
      this.primaryActionFn();
    }
  }

  render(container) {
    this.destroy();
    this.container = container;

    const state = this.ctx.store.getState();
    const enabledModes = GAME_MODES.filter((m) => state.settings.enabledModes.includes(m.id));
    let activeMode = enabledModes.find((m) => m.id === state.activeMode) || enabledModes[0] || GAME_MODES[0];
    if (activeMode.id !== state.activeMode) {
      this.ctx.store.setActiveMode(activeMode.id);
    }

    const total = state.participants.length;
    const pool = this.ctx.store.getRemainingParticipants();
    const remaining = pool.length;
    const selectedSet = new Set(state.session.selectedIds);
    const canUndo = state.history.some((h) => h.sessionId === state.session.id);
    const isPresentation = this.ctx.router.presentationMode;
    const autoLoop = Boolean(state.settings.autoLoop);
    const muted = state.settings.audio.muted;
    const sessionHistory = state.history.filter((h) => h.sessionId === state.session.id);
    const modeHistory = sessionHistory.filter((h) => h.modeId === activeMode.id);
    const shownHistory = this.historyScope === 'session' ? sessionHistory : modeHistory;

    container.innerHTML = `
      <div class="stage-shell view-enter">
        <div class="stage-hud">
          <div class="stage-hud__left">
            <button type="button" class="btn btn--ghost btn--sm" id="stage-back-btn">
              ${iconSvg('arrow-left')} Back
            </button>
            <div class="stage-mode-title">
              ${iconSvg(activeMode.icon)} <span>${activeMode.name}</span>
            </div>
            <span class="stage-counter" title="Remaining participants in active pool">
              ${iconSvg('users')} ${remaining} / ${total} Left
            </span>
          </div>

          <div class="stage-hud__right">
            <button type="button" class="btn btn--sm ${this.showGuests ? 'btn--gold' : 'btn--ghost'}" id="stage-guests-toggle" title="Toggle Left Add Guests Panel" aria-expanded="${this.showGuests}">
              ${iconSvg('plus')} Guests (${total})
            </button>
            <button type="button" class="btn btn--sm ${this.showHistory ? 'btn--gold' : 'btn--ghost'}" id="stage-history-toggle" title="Toggle Right History Panel" aria-expanded="${this.showHistory}">
              ${iconSvg('history')} History (${modeHistory.length})
            </button>
            <button type="button" class="icon-btn" id="stage-undo-btn" title="Undo Last Selection" aria-label="Undo Last Selection" ${canUndo ? '' : 'disabled'}>
              ${iconSvg('undo')}
            </button>
            <button type="button" class="icon-btn" id="stage-reset-btn" title="Reset Selection Pool" aria-label="Reset Selection Pool">
              ${iconSvg('refresh')}
            </button>
            <button type="button" class="icon-btn" id="stage-mute-btn" title="Mute / Unmute (M)" aria-label="Mute or Unmute">
              ${iconSvg(muted ? 'volume-x' : 'volume-2')}
            </button>
            <button type="button" class="btn btn--sm ${autoLoop ? 'btn--gold' : 'btn--ghost'}" id="stage-loop-btn" title="Auto-Loop rounds continuously">
              ${iconSvg('refresh')} Loop: ${autoLoop ? 'On' : 'Off'}
            </button>
            <button type="button" class="btn btn--sm btn--ghost" id="stage-motion-btn" title="Send 2026 Year End Thanksgiving Motion Screen to TV (keeps host controls here)">
              ${iconSvg('tv')} Motion &rarr; TV
            </button>
            <button type="button" class="btn btn--sm btn--ghost" id="stage-tv-btn" title="Open Separate TV Display Window (Dual Screen)">
              ${iconSvg('tv')} TV Window
            </button>
            <button type="button" class="btn btn--sm ${isPresentation ? 'btn--primary' : 'btn--gold'}" id="stage-present-btn" title="Hide controls & show only the game (F)">
              ${iconSvg(isPresentation ? 'x' : 'maximize')} ${isPresentation ? 'Exit Present' : 'Present'}
            </button>
          </div>
        </div>

        <div class="present-event-banner">
          <span class="present-event-banner__title">2026 Year End Thanksgiving</span>
          <span class="present-event-banner__sub">${escapeHtml(activeMode.name)} &bull; ${remaining} of ${total} Remaining</span>
        </div>

        <button type="button" class="present-exit-pill" id="present-exit-pill" title="Exit Presentation Mode (F)">
          ${iconSvg('x')} Exit Present
        </button>

        <div class="stage-mode-strip" role="tablist" aria-label="Switch game mode">
          ${enabledModes.map((m) => `
            <button type="button" role="tab" aria-selected="${m.id === activeMode.id}" class="stage-pill${m.id === activeMode.id ? ' is-active' : ''}" data-switch-mode="${m.id}">
              ${iconSvg(m.icon)} <span>${m.shortName}</span>
            </button>
          `).join('')}
        </div>

        <div class="stage-workspace">
          <!-- Left Toggleable Add / Manage Guests Panel -->
          <aside class="stage-side stage-guests${this.showGuests ? ' is-open' : ''}" id="stage-guests-panel" aria-label="Add and manage guests">
            <div class="stage-side__inner">
              <div class="stage-side__head">
                <div class="stage-side__title">
                  ${iconSvg('users')}
                  <span>Guests (${remaining}/${total})</span>
                </div>
                <button type="button" class="icon-btn" id="stage-guests-close" title="Hide Guests Panel" aria-label="Hide Guests Panel">
                  ${iconSvg('x')}
                </button>
              </div>

              <form id="stage-add-single-form" class="stage-guest-form">
                <input id="stage-single-name" class="input" type="text" maxlength="80" placeholder="Add guest name..." aria-label="Add guest name" />
                <button type="submit" class="btn btn--gold btn--sm">${iconSvg('plus')}</button>
              </form>

              <form id="stage-add-bulk-form" class="stage-bulk-form">
                <textarea id="stage-bulk-names" class="textarea" rows="3" placeholder="Paste list (one per line, auto-randomized)..." aria-label="Paste multiple guest names"></textarea>
                <div class="stage-bulk-actions">
                  <button type="submit" class="btn btn--primary btn--sm" style="flex:1;">${iconSvg('upload')} Add List</button>
                  <button type="button" class="btn btn--ghost btn--sm" id="stage-full-guests-btn" title="Open Full Participant Manager">Manage All</button>
                </div>
              </form>

              <div class="stage-side__list">
                ${state.participants.length === 0
                  ? `<div class="stage-side__empty">No guests yet. Add names above or load demo guests in the arena.</div>`
                  : state.participants.map((p) => {
                      const isPicked = selectedSet.has(p.id);
                      return `
                        <div class="stage-guest-row${isPicked ? ' is-picked' : ''}">
                          <span class="stage-guest-row__name" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</span>
                          <span class="stage-guest-row__status">${isPicked ? 'Picked' : 'Ready'}</span>
                          <button type="button" class="stage-guest-row__del" data-remove-pid="${escapeHtml(p.id)}" title="Remove ${escapeHtml(p.name)}" aria-label="Remove ${escapeHtml(p.name)}">
                            ${iconSvg('x')}
                          </button>
                        </div>
                      `;
                    }).join('')}
              </div>
            </div>
          </aside>

          <!-- Center Game Arena -->
          <div class="stage-arena" id="stage-arena"></div>

          <!-- Right Toggleable History Panel -->
          <aside class="stage-side stage-history${this.showHistory ? ' is-open' : ''}" id="stage-history-panel" aria-label="Game history">
            <div class="stage-side__inner">
              <div class="stage-side__head">
                <div class="stage-side__title">
                  ${iconSvg('history')}
                  <span>${this.historyScope === 'session' ? 'Session Picks' : `${escapeHtml(activeMode.shortName)} Picks`}</span>
                </div>
                <button type="button" class="icon-btn" id="stage-history-close" title="Hide History" aria-label="Hide History">
                  ${iconSvg('x')}
                </button>
              </div>

              <div class="stage-history__tabs">
                <button type="button" class="stage-history__tab${this.historyScope === 'mode' ? ' is-active' : ''}" data-hscope="mode">
                  This Game (${modeHistory.length})
                </button>
                <button type="button" class="stage-history__tab${this.historyScope === 'session' ? ' is-active' : ''}" data-hscope="session">
                  All Games (${sessionHistory.length})
                </button>
              </div>

              ${shownHistory.length > 0 ? `
                <div class="stage-history__bulk">
                  <label class="stage-history__checkall">
                    <input type="checkbox" id="stage-h-select-all" ${shownHistory.every((h) => this.selectedHistoryIds.has(h.id)) ? 'checked' : ''} />
                    <span>Select all</span>
                  </label>
                  <button type="button" class="btn btn--danger btn--sm" id="stage-h-delete-btn" ${this.selectedHistoryIds.size === 0 ? 'disabled' : ''}>
                    ${iconSvg('trash')} Delete (${this.selectedHistoryIds.size})
                  </button>
                </div>
              ` : ''}

              <div class="stage-side__list">
                ${shownHistory.length === 0
                  ? `<div class="stage-side__empty">No picks yet in ${this.historyScope === 'session' ? 'this session' : escapeHtml(activeMode.name)}.</div>`
                  : shownHistory.map((h) => {
                      const slotTag = Number.isInteger(h.slotNumber)
                        ? `<span class="stage-history__slot">#${h.slotNumber}</span>`
                        : '';
                      const timeStr = formatTime(h.timestamp);
                      const subParts = [];
                      if (this.historyScope === 'session') subParts.push(escapeHtml(h.modeName));
                      if (timeStr) subParts.push(escapeHtml(timeStr));
                      return `
                        <div class="stage-history__row">
                          <input type="checkbox" class="stage-history__chk" data-stage-hid="${escapeHtml(h.id)}" aria-label="Select ${escapeHtml(h.participantName)}" ${this.selectedHistoryIds.has(h.id) ? 'checked' : ''} />
                          <span class="stage-history__num tabular">${h.selectionNumber}</span>
                          <div class="stage-history__info">
                            <span class="stage-history__name">${escapeHtml(h.participantName)}</span>
                            <span class="stage-history__mode tabular">${subParts.join(' &middot; ')}</span>
                          </div>
                          ${slotTag}
                        </div>
                      `;
                    }).join('')}
              </div>
            </div>
          </aside>
        </div>

        <div class="stage-hint">
          Shortcuts: <kbd>Space</kbd> / <kbd>Enter</kbd> Play &amp; Continue &bull;
          <kbd>F</kbd> Full-Screen &bull; <kbd>M</kbd> Mute &bull; <kbd>Esc</kbd> Exit Overlay
        </div>
      </div>
    `;

    const arena = container.querySelector('#stage-arena');

    const guestsPanel = container.querySelector('#stage-guests-panel');
    const historyPanel = container.querySelector('#stage-history-panel');
    const guestsToggleBtn = container.querySelector('#stage-guests-toggle');
    const historyToggleBtn = container.querySelector('#stage-history-toggle');

    const syncToggleBtn = (btn, open) => {
      if (!btn) return;
      btn.classList.toggle('btn--gold', open);
      btn.classList.toggle('btn--ghost', !open);
      btn.setAttribute('aria-expanded', String(open));
    };

    // Smooth in-place panel toggles (never tears down the active game or wheel!)
    const toggleGuests = () => {
      this.showGuests = !this.showGuests;
      this.ctx.audio.sfx.click();
      guestsPanel?.classList.toggle('is-open', this.showGuests);
      syncToggleBtn(guestsToggleBtn, this.showGuests);
      if (this.showGuests) {
        setTimeout(() => container.querySelector('#stage-single-name')?.focus(), 160);
      }
    };

    const toggleHistory = () => {
      this.showHistory = !this.showHistory;
      this.ctx.audio.sfx.click();
      historyPanel?.classList.toggle('is-open', this.showHistory);
      syncToggleBtn(historyToggleBtn, this.showHistory);
    };

    guestsToggleBtn?.addEventListener('click', toggleGuests);
    container.querySelector('#stage-guests-close')?.addEventListener('click', toggleGuests);
    historyToggleBtn?.addEventListener('click', toggleHistory);
    container.querySelector('#stage-history-close')?.addEventListener('click', toggleHistory);

    // Left Guests Panel Actions
    container.querySelector('#stage-add-single-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.ctx.selectionEngine.isLocked()) return;
      const input = container.querySelector('#stage-single-name');
      const name = input.value.trim();
      if (!name) return;
      this.ctx.store.addParticipant(name);
      this.ctx.audio.sfx.click();
      showToast(`Added "${name}" to the game!`, 'success');
      this.render(container);
      container.querySelector('#stage-single-name')?.focus();
    });

    container.querySelector('#stage-add-bulk-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.ctx.selectionEngine.isLocked()) return;
      const textarea = container.querySelector('#stage-bulk-names');
      const entries = parseParticipantText(textarea.value);
      if (entries.length === 0) {
        showToast('Paste at least one guest name.', 'warning');
        return;
      }
      const added = this.ctx.store.addParticipantsBulk(entries, { randomize: true });
      this.ctx.audio.sfx.click();
      showToast(`Added ${added.length} guest${added.length === 1 ? '' : 's'} (randomized)!`, 'success');
      this.render(container);
    });

    container.querySelector('#stage-full-guests-btn')?.addEventListener('click', () => {
      if (this.ctx.selectionEngine.isLocked()) return;
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      this.ctx.router.navigate('participants', { presentation: false });
    });

    container.querySelectorAll('[data-remove-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.ctx.selectionEngine.isLocked()) return;
        const pid = btn.getAttribute('data-remove-pid');
        this.ctx.store.removeParticipant(pid);
        this.ctx.audio.sfx.click();
        this.render(container);
      });
    });

    container.querySelector('#stage-back-btn')?.addEventListener('click', () => {
      if (this.ctx.selectionEngine.isLocked()) return;
      this.ctx.audio.sfx.click();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
      this.ctx.router.navigate('modes', { presentation: false });
    });

    container.querySelector('#stage-undo-btn')?.addEventListener('click', () => {
      if (this.ctx.selectionEngine.isLocked()) return;
      const undone = this.ctx.selectionEngine.undoLast();
      if (undone) {
        this.ctx.audio.sfx.click();
        showToast(`Restored "${undone.participantName}" to the active pool.`, 'warning');
        this.render(container);
      }
    });

    container.querySelector('#stage-reset-btn')?.addEventListener('click', async () => {
      if (this.ctx.selectionEngine.isLocked()) return;
      const ok = await confirmDialog({
        title: 'Reset Active Game Pool?',
        message: 'Starts a new session with every participant restored to the pool. Your history stays preserved.',
        confirmLabel: 'Reset Pool',
      });
      if (ok) {
        this.ctx.store.startNewSession(true);
        showToast('Fresh game session started!', 'success');
        this.render(container);
      }
    });

    container.querySelector('#stage-mute-btn')?.addEventListener('click', () => {
      this.ctx.audio.toggleMute();
      const nowMuted = this.ctx.store.getState().settings.audio.muted;
      container.querySelector('#stage-mute-btn').innerHTML = iconSvg(nowMuted ? 'volume-x' : 'volume-2');
    });

    const togglePresent = () => {
      const next = !this.ctx.router.presentationMode;
      this.ctx.router.setPresentationMode(next);
      if (next && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (!next && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      this.render(container);
    };

    container.querySelector('#stage-present-btn')?.addEventListener('click', togglePresent);
    container.querySelector('#present-exit-pill')?.addEventListener('click', togglePresent);

    container.querySelector('#stage-loop-btn')?.addEventListener('click', () => {
      this.ctx.audio.sfx.click();
      const nextLoop = !this.ctx.store.getState().settings.autoLoop;
      this.ctx.store.updateSettings({ autoLoop: nextLoop });
      showToast(nextLoop ? 'Auto-Loop enabled! Rounds will continue automatically.' : 'Auto-Loop turned off.', 'info');
      this.render(container);
    });

    container.querySelector('#stage-motion-btn')?.addEventListener('click', () => {
      if (this.ctx.selectionEngine.isLocked()) return;
      this.ctx.audio.sfx.click();
      if (this.ctx.tvSync?.tvPopup && !this.ctx.tvSync.tvPopup.closed) {
        this.ctx.tvSync.send({ type: 'SHOW_MOTION' });
        showToast('TV switched to 2026 Year End Thanksgiving Motion Screen! Prep here.', 'success', 3500);
      } else {
        const ok = this.ctx.tvSync?.openTvWindow('motion');
        if (ok) {
          setTimeout(() => this.ctx.tvSync?.send({ type: 'SHOW_MOTION' }), 350);
          showToast('Motion Screen opened on TV! Keep prepping here on your laptop.', 'success', 4000);
        } else {
          this.ctx.router.navigate('motion', { presentation: false });
        }
      }
    });

    container.querySelector('#stage-tv-btn')?.addEventListener('click', () => {
      this.ctx.audio.sfx.click();
      const opened = this.ctx.tvSync?.openTvWindow();
      if (opened) {
        showToast('TV Display Window opened! Drag it to your TV/projector.', 'success', 4000);
      } else {
        showToast('Pop-up blocked — allow pop-ups or use Present (F).', 'warning');
      }
    });

    container.querySelectorAll('[data-switch-mode]').forEach((pill) => {
      pill.addEventListener('click', () => {
        if (this.ctx.selectionEngine.isLocked()) return;
        const target = pill.getAttribute('data-switch-mode');
        if (target === activeMode.id) return;
        this.ctx.audio.sfx.click();
        this.ctx.store.setActiveMode(target);
        this.render(container);
      });
    });

    container.querySelectorAll('[data-hscope]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.historyScope = tab.getAttribute('data-hscope');
        this.ctx.audio.sfx.click();
        this.render(container);
      });
    });

    container.querySelector('#stage-h-select-all')?.addEventListener('change', (e) => {
      if (e.target.checked) {
        for (const h of shownHistory) this.selectedHistoryIds.add(h.id);
      } else {
        for (const h of shownHistory) this.selectedHistoryIds.delete(h.id);
      }
      this.render(container);
    });

    container.querySelectorAll('[data-stage-hid]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.getAttribute('data-stage-hid');
        if (chk.checked) this.selectedHistoryIds.add(id);
        else this.selectedHistoryIds.delete(id);
        const delBtn = container.querySelector('#stage-h-delete-btn');
        if (delBtn) {
          delBtn.disabled = this.selectedHistoryIds.size === 0;
          delBtn.innerHTML = `${iconSvg('trash')} Delete (${this.selectedHistoryIds.size})`;
        }
      });
    });

    container.querySelector('#stage-h-delete-btn')?.addEventListener('click', async () => {
      if (this.ctx.selectionEngine.isLocked() || this.selectedHistoryIds.size === 0) return;
      const count = this.selectedHistoryIds.size;
      const ok = await confirmDialog({
        title: `Delete ${count} Pick${count === 1 ? '' : 's'}?`,
        message: 'Deleted picks are removed from history and any eliminated guests in this session will be restored to the active game.',
        confirmLabel: `Delete (${count})`,
        danger: true,
      });
      if (!ok) return;
      this.ctx.store.deleteHistoryEntries([...this.selectedHistoryIds]);
      this.selectedHistoryIds.clear();
      this.ctx.audio.sfx.click();
      showToast(`Deleted ${count} history record${count === 1 ? '' : 's'}.`, 'info');
      this.render(container);
    });

    // Empty or finished states
    if (total === 0) {
      arena.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">${iconSvg('users')}</div>
          <h3>No Participants Loaded</h3>
          <p>Add guests or load a demo roster to start playing ${activeMode.name}.</p>
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn--gold" id="stage-add-btn">${iconSvg('plus')} Manage Participants</button>
            <button type="button" class="btn btn--ghost" id="stage-demo-btn">${iconSvg('users')} Load 12 Demo Guests</button>
          </div>
        </div>
      `;
      arena.querySelector('#stage-add-btn')?.addEventListener('click', () => this.ctx.router.navigate('participants', { presentation: false }));
      arena.querySelector('#stage-demo-btn')?.addEventListener('click', () => {
        this.ctx.loadSampleParticipants();
        this.render(container);
      });
      return;
    }

    if (remaining === 0) {
      this.ctx.celebration.launchFireworks(3);
      arena.innerHTML = `
        <div class="final-celebration">
          <div class="final-celebration__trophy">${iconSvg('trophy')}</div>
          <h2>Every Gift Has Been Celebrated!</h2>
          <p class="view-subtitle" style="text-align:center;">
            All ${total} participants have been selected in this session. Happy holidays and cheers to an amazing year!
          </p>
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; justify-content:center; margin-top:var(--space-3);">
            <button type="button" class="btn btn--gold btn--lg" id="stage-new-round-btn">${iconSvg('refresh')} Play Again (New Session)</button>
            <button type="button" class="btn btn--ghost btn--lg" id="stage-view-history-btn">${iconSvg('history')} View Results History</button>
          </div>
        </div>
      `;
      arena.querySelector('#stage-new-round-btn')?.addEventListener('click', () => {
        this.ctx.store.startNewSession(true);
        showToast('New party round ready!', 'success');
        this.render(container);
      });
      arena.querySelector('#stage-view-history-btn')?.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        this.ctx.router.navigate('history', { presentation: false });
      });

      if (autoLoop && !this.ctx.tvSync?.isTvWindow) {
        this.autoLoopTimer = setTimeout(() => {
          this.ctx.store.startNewSession(true);
          this.render(container);
        }, 4200);
      }
      return;
    }

    // Mount the active game mode
    const mountFn = MODE_MOUNTS[activeMode.id] || mountMysteryBox;
    const handle = mountFn(arena, {
      ctx: this.ctx,
      pool,
      onRoundComplete: () => this.render(container),
    });

    if (handle) {
      this.cleanupFn = handle.cleanup || null;
      this.primaryActionFn = handle.primaryAction || null;
    }

    // Auto-Loop triggers the next round automatically after a short beat
    if (autoLoop && !this.ctx.tvSync?.isTvWindow && typeof this.primaryActionFn === 'function') {
      this.autoLoopTimer = setTimeout(() => {
        this.triggerPrimaryAction();
      }, 1400);
    }
  }
}
