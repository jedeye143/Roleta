/**
 * GIFT FEST! — Tactile Color-Block Party Game Home Screen
 */

import { GAME_MODES } from '../core/constants.js';
import { escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { gameArt } from '../ui/game-art.js';
import { showToast } from '../ui/toast.js';

const POSTER_META = {
  'mystery-box': { bg: '#8E2635', lip: '#631722', sub: 'Pick & unwrap a gift box' },
  'lucky-spin': { bg: '#1A5C45', lip: '#0F3B2B', sub: 'Spin the big party wheel' },
  'lucky-slots': { bg: '#B88725', lip: '#825E14', sub: 'Three reels, one jackpot' },
  'gift-grabber': { bg: '#214F75', lip: '#14334D', sub: 'Drop the claw & grab a prize' },
  'mystery-envelope': { bg: '#632B6E', lip: '#401A48', sub: 'Break the wax seal to reveal' },
  'grand-draw': { bg: '#243159', lip: '#151E3B', sub: 'Countdown stage & fireworks' },
  'prize-drop': { bg: '#186E75', lip: '#0E484D', sub: 'Drop a puck down the pegs' },
  'balloon-pop': { bg: '#B83B48', lip: '#7E222C', sub: 'Pop a floating balloon' },
  'dice-roll': { bg: '#2E6B4E', lip: '#1B4531', sub: 'Roll big party dice' },
  'golden-scratch': { bg: '#8C621C', lip: '#5C3F0E', sub: 'Scratch off the gold foil' },
  'treasure-chest': { bg: '#6E4119', lip: '#47280D', sub: 'Unlock a treasure chest' },
  'horse-race': { bg: '#1E5278', lip: '#11334D', sub: '6-lane sprint to the finish' },
};

export function renderHomeView(container, ctx) {
  const state = ctx.store.getState();
  const total = state.participants.length;
  const remaining = ctx.store.getRemainingParticipants().length;
  const selected = total - remaining;
  const enabledSet = new Set(state.settings.enabledModes);
  const modes = GAME_MODES.filter((m) => enabledSet.has(m.id));
  const lastPick = state.history.find((h) => h.sessionId === state.session.id);

  container.innerHTML = `
    <div class="home-arcade view-enter">
      <!-- Compact, Joyful Top Bar inside Home -->
      <section class="home-intro">
        <div class="home-intro__left">
          <h1 class="home-intro__title">2026 Year End Thanksgiving</h1>
          <div class="home-intro__pills tabular">
            <span class="pill-chip pill-chip--emerald">${remaining} left</span>
            <span class="pill-chip">${total} guests</span>
            <span class="pill-chip">${selected} picked</span>
            ${lastPick ? `<span class="pill-chip pill-chip--gold">Last: ${escapeHtml(lastPick.participantName)}</span>` : ''}
          </div>
        </div>
        <div class="home-intro__right">
          ${total === 0 ? `
            <button type="button" class="btn-chunky btn-chunky--gold" id="home-load-demo">
              ${iconSvg('users')} Load 12 Sample Guests
            </button>
          ` : `
            <button type="button" class="btn-chunky btn-chunky--primary" id="home-quick-play">
              ${iconSvg('play')} Play Now
            </button>
          `}
          <button type="button" class="btn-chunky btn-chunky--light" id="home-cast-motion" title="Open Motion Screen ONLY on TV while you prep here">
            ${iconSvg('tv')} TV Motion
          </button>
          <button type="button" class="btn-chunky btn-chunky--light" data-go="motion">
            Preview Motion
          </button>
          <button type="button" class="btn-chunky btn-chunky--light" data-go="participants">
            ${iconSvg('users')} ${total === 0 ? 'Add Guests' : 'Manage Guests'}
          </button>
        </div>
      </section>

      <!-- Big Tactile Illustrated Game Poster Grid -->
      <section class="poster-grid" aria-label="Game modes">
        ${modes.map((mode) => {
          const meta = POSTER_META[mode.id] || POSTER_META['mystery-box'];
          return `
            <button
              type="button"
              class="poster-card"
              data-launch-mode="${mode.id}"
              style="--poster-bg: ${meta.bg}; --poster-lip: ${meta.lip};"
            >
              <span class="poster-card__art">${gameArt(mode.id)}</span>
              <span class="poster-card__footer">
                <span class="poster-card__text">
                  <span class="poster-card__title">${escapeHtml(mode.name)}</span>
                  <span class="poster-card__sub">${escapeHtml(meta.sub)}</span>
                </span>
                <span class="poster-card__play" aria-hidden="true">${iconSvg('play')}</span>
              </span>
            </button>
          `;
        }).join('')}
      </section>

      <!-- Two Bold Extra Activity Banners -->
      <section class="extras-row" aria-label="Party tools">
        <button type="button" class="extra-banner extra-banner--santa" data-go="secret-santa">
          <span class="extra-banner__art">${gameArt('secret-santa')}</span>
          <span class="extra-banner__text">
            <strong>Secret Gifter</strong>
            <span>Private gift pairs with zero self-matches &amp; printable list.</span>
          </span>
          <span class="extra-banner__cta">Open ${iconSvg('play')}</span>
        </button>

        <button type="button" class="extra-banner extra-banner--order" data-go="gift-order">
          <span class="extra-banner__art">${gameArt('gift-order')}</span>
          <span class="extra-banner__text">
            <strong>Gift Order</strong>
            <span>Shuffle turn order and reveal each spot one by one.</span>
          </span>
          <span class="extra-banner__cta">Open ${iconSvg('play')}</span>
        </button>
      </section>
    </div>
  `;

  const launchMode = (modeId) => {
    ctx.audio.sfx.click();
    if (ctx.store.getState().participants.length === 0) {
      showToast('Add participants first to start playing.', 'warning');
      ctx.router.navigate('participants');
      return;
    }
    ctx.store.setActiveMode(modeId);
    ctx.router.navigate('stage', { presentation: false });
  };

  container.querySelector('#home-quick-play')?.addEventListener('click', () => {
    launchMode(state.activeMode || 'mystery-box');
  });

  container.querySelector('#home-load-demo')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    ctx.loadSampleParticipants();
    renderHomeView(container, ctx);
  });

  container.querySelector('#home-cast-motion')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    const ok = ctx.tvSync?.openTvWindow('motion');
    if (ok) {
      setTimeout(() => ctx.tvSync?.send({ type: 'SHOW_MOTION' }), 350);
      showToast('2026 Year End Thanksgiving is now playing on TV! Prep your guests & records here.', 'success', 4500);
    } else {
      showToast('Pop-up blocked — allow pop-ups or click Preview Motion.', 'warning');
    }
  });

  container.querySelectorAll('[data-launch-mode]').forEach((btn) => {
    btn.addEventListener('click', () => launchMode(btn.getAttribute('data-launch-mode')));
  });

  container.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.audio.sfx.click();
      ctx.router.navigate(btn.getAttribute('data-go'));
    });
  });
}
