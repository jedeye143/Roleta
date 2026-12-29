/**
 * GIFT FEST! — Game Mode Selection Gallery (Illustrated Posters)
 */

import { GAME_MODES } from '../core/constants.js';
import { escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { gameArt } from '../ui/game-art.js';
import { showToast } from '../ui/toast.js';

const POSTER_META = {
  'mystery-box': { bg: '#8E2635', lip: '#631722' },
  'lucky-spin': { bg: '#1A5C45', lip: '#0F3B2B' },
  'lucky-slots': { bg: '#B88725', lip: '#825E14' },
  'gift-grabber': { bg: '#214F75', lip: '#14334D' },
  'mystery-envelope': { bg: '#632B6E', lip: '#401A48' },
  'grand-draw': { bg: '#243159', lip: '#151E3B' },
  'prize-drop': { bg: '#186E75', lip: '#0E484D' },
  'balloon-pop': { bg: '#B83B48', lip: '#7E222C' },
  'dice-roll': { bg: '#2E6B4E', lip: '#1B4531' },
  'golden-scratch': { bg: '#8C621C', lip: '#5C3F0E' },
  'treasure-chest': { bg: '#6E4119', lip: '#47280D' },
  'horse-race': { bg: '#1E5278', lip: '#11334D' },
};

export function renderModesView(container, ctx) {
  const state = ctx.store.getState();
  const enabledSet = new Set(state.settings.enabledModes);
  const modes = GAME_MODES.filter((m) => enabledSet.has(m.id));
  const remaining = ctx.store.getRemainingParticipants().length;
  const total = state.participants.length;

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title">Game Modes</h1>
          <p class="view-subtitle">
            ${remaining} of ${total} participants remaining in the active pool. Every mode uses the same fair random engine.
          </p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn btn--ghost" id="modes-manage-btn">${iconSvg('users')} Participants (${total})</button>
          <button type="button" class="btn btn--ghost" id="modes-settings-btn">${iconSvg('settings')} Toggle Modes</button>
        </div>
      </div>

      ${total === 0 ? `
        <div class="panel" style="margin-bottom: var(--space-5); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--space-3);">
          <span>No participants added yet. Load a sample roster to try every game immediately.</span>
          <button type="button" class="btn btn--primary btn--sm" id="modes-load-demo">${iconSvg('users')} Load 12 Sample Guests</button>
        </div>
      ` : ''}

      <div class="poster-grid">
        ${modes.map((mode) => {
          const meta = POSTER_META[mode.id] || POSTER_META['mystery-box'];
          return `
            <article class="poster-showcase" style="--poster-bg: ${meta.bg}; --poster-lip: ${meta.lip};">
              ${mode.signature ? '<span class="poster-tag">Fan Favorite</span>' : ''}
              <div class="poster-card__art">${gameArt(mode.id)}</div>
              <div class="poster-showcase__body">
                <h3>${escapeHtml(mode.name)}</h3>
                <p>${escapeHtml(mode.description)}</p>
                <div class="poster-showcase__actions">
                  <button type="button" class="btn-chunky btn-chunky--gold" style="flex:1;" data-play-mode="${mode.id}">
                    ${iconSvg('play')} ${escapeHtml(mode.cta)}
                  </button>
                  <button type="button" class="btn-chunky btn-chunky--translucent" data-present-mode="${mode.id}" title="Full-Screen Presentation" aria-label="Present ${escapeHtml(mode.name)} fullscreen">
                    ${iconSvg('tv')}
                  </button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelector('#modes-manage-btn')?.addEventListener('click', () => ctx.router.navigate('participants'));
  container.querySelector('#modes-settings-btn')?.addEventListener('click', () => ctx.router.navigate('settings'));
  container.querySelector('#modes-load-demo')?.addEventListener('click', () => {
    ctx.loadSampleParticipants();
    renderModesView(container, ctx);
  });

  const openMode = (modeId, presentation) => {
    ctx.audio.sfx.click();
    if (ctx.store.getState().participants.length === 0) {
      showToast('Please add at least one participant first.', 'warning');
      ctx.router.navigate('participants');
      return;
    }
    ctx.store.setActiveMode(modeId);
    if (presentation) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
    ctx.router.navigate('stage', { presentation });
  };

  container.querySelectorAll('[data-play-mode]').forEach((btn) => {
    btn.addEventListener('click', () => openMode(btn.getAttribute('data-play-mode'), false));
  });
  container.querySelectorAll('[data-present-mode]').forEach((btn) => {
    btn.addEventListener('click', () => openMode(btn.getAttribute('data-present-mode'), true));
  });
}
