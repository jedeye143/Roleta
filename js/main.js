/**
 * GIFT FEST! — Application Bootstrap & Global Orchestration
 */

import { SAMPLE_PARTICIPANTS } from './core/constants.js';
import { AppStore } from './core/store.js';
import { SelectionEngine } from './core/selection-engine.js';
import { Router } from './core/router.js';
import { TvSync } from './core/tv-sync.js';
import { AudioEngine } from './audio/audio-engine.js';
import { SnowCanvas } from './effects/snow-canvas.js';
import { CelebrationCanvas } from './effects/celebration-canvas.js';
import { hydrateIcons, iconSvg } from './ui/icons.js';
import { RevealOverlay } from './ui/reveal-overlay.js';
import { showToast } from './ui/toast.js';

import { renderHomeView } from './views/home-view.js';
import { renderParticipantsView } from './views/participants-view.js';
import { renderModesView } from './views/modes-view.js';
import { renderHistoryView } from './views/history-view.js';
import { renderSecretSantaView } from './views/secret-santa-view.js';
import { renderGiftOrderView } from './views/gift-order-view.js';
import { renderSettingsView } from './views/settings-view.js';
import { renderMotionView } from './views/motion-view.js';
import { GameStageController } from './games/game-controller.js';

function bootstrap() {
  hydrateIcons(document);

  const store = new AppStore();
  const router = new Router();
  const tvSync = new TvSync();
  const audio = new AudioEngine(store);
  const selectionEngine = new SelectionEngine(store, tvSync);
  const snow = new SnowCanvas(document.getElementById('snow-canvas'), store);
  const celebration = new CelebrationCanvas(document.getElementById('celebration-canvas'), store, audio);

  const ctx = {
    store,
    router,
    tvSync,
    audio,
    selectionEngine,
    snow,
    celebration,
    revealOverlay: null,
    loadSampleParticipants: () => {
      store.addParticipantsBulk(SAMPLE_PARTICIPANTS);
      audio.sfx.winnerFanfare();
      celebration.burstConfetti(70);
      showToast(`Loaded ${SAMPLE_PARTICIPANTS.length} sample participants!`, 'success');
    },
  };

  ctx.revealOverlay = new RevealOverlay(ctx);
  const stageController = new GameStageController(ctx);
  const mainEl = document.getElementById('main-content');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const headerMuteBtn = document.getElementById('header-mute-btn');
  const headerPresentBtn = document.getElementById('header-present-btn');

  // Apply theme & motion classes
  const applyVisualSettings = () => {
    const { settings } = store.getState();
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.body.classList.toggle('reduced-motion', settings.animationIntensity === 'reduced');
    if (headerMuteBtn) {
      headerMuteBtn.innerHTML = iconSvg(settings.audio.muted ? 'volume-x' : 'volume-2');
      headerMuteBtn.setAttribute('aria-label', settings.audio.muted ? 'Unmute Audio' : 'Mute Audio');
    }
  };

  applyVisualSettings();
  store.subscribe((_state, type) => {
    if (type === 'settings' || type === 'reset' || type === 'import') {
      applyVisualSettings();
    }
    if (!tvSync.isTvWindow) {
      tvSync.send({ type: 'STATE_SYNC' });
    }
  });

  if (store.recoveredFromError) {
    showToast('Saved data was corrupted and safely reset.', 'warning', 4500);
  }

  // Unlock Web Audio API on first gesture
  const unlockOnce = () => {
    audio.unlock();
    document.removeEventListener('pointerdown', unlockOnce);
    document.removeEventListener('keydown', unlockOnce);
  };
  document.addEventListener('pointerdown', unlockOnce, { once: true });
  document.addEventListener('keydown', unlockOnce, { once: true });

  // View renderer registry
  let motionCleanup = null;
  const VIEWS = {
    home: (el) => renderHomeView(el, ctx),
    participants: (el) => renderParticipantsView(el, ctx),
    modes: (el) => renderModesView(el, ctx),
    'secret-santa': (el) => renderSecretSantaView(el, ctx),
    'gift-order': (el) => renderGiftOrderView(el, ctx),
    history: (el) => renderHistoryView(el, ctx),
    settings: (el) => renderSettingsView(el, ctx),
    motion: (el) => { motionCleanup = renderMotionView(el, ctx); },
    stage: (el) => stageController.render(el),
  };

  const renderCurrent = (viewId) => {
    if (typeof motionCleanup === 'function') {
      motionCleanup();
      motionCleanup = null;
    }
    if (viewId !== 'stage') stageController.destroy();
    const renderer = VIEWS[viewId] || VIEWS.home;
    renderer(mainEl);

    // Highlight active nav item
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.getAttribute('data-nav');
      const isMatch = target === viewId || (viewId === 'stage' && target === 'modes');
      btn.classList.toggle('is-active', isMatch);
    });

    // Close mobile drawer
    if (mobileNav && !mobileNav.hidden) {
      mobileNav.hidden = true;
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    }
  };

  router.subscribe((viewId) => renderCurrent(viewId));

  // Header & mobile nav clicks
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.sfx.click();
      router.navigate(btn.getAttribute('data-nav'));
    });
  });

  mobileMenuBtn?.addEventListener('click', () => {
    const nextHidden = !mobileNav.hidden;
    mobileNav.hidden = nextHidden;
    mobileMenuBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  headerMuteBtn?.addEventListener('click', () => {
    audio.unlock();
    audio.toggleMute();
  });

  headerPresentBtn?.addEventListener('click', () => {
    audio.sfx.click();
    if (store.getState().participants.length === 0) {
      showToast('Add participants first to launch presentation mode.', 'warning');
      router.navigate('participants');
      return;
    }
    document.documentElement.requestFullscreen?.().catch(() => {});
    router.navigate('stage', { presentation: true });
  });

  // Global keyboard shortcuts (safe when typing in inputs)
  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

    const modalOpen = !document.getElementById('modal-root')?.hidden;
    if (modalOpen || ctx.revealOverlay.isOpen()) return;

    if (e.key === 'm' || e.key === 'M') {
      audio.unlock();
      audio.toggleMute();
      showToast(store.getState().settings.audio.muted ? 'Audio muted' : 'Audio unmuted', 'info', 1600);
    } else if (e.key === 'f' || e.key === 'F') {
      router.toggleFullscreen();
      if (router.currentView === 'stage') {
        router.setPresentationMode(!router.presentationMode);
      }
    } else if (router.currentView === 'stage' && (e.key === ' ' || e.key === 'Enter')) {
      if (tag === 'button') return; // Avoid double trigger when a button has focus
      e.preventDefault();
      stageController.triggerPrimaryAction();
    }
  });

  // Initial route (TV window opens directly in full-screen presentation mode)
  if (tvSync.isTvWindow) {
    document.body.classList.add('is-tv-window');
    tvSync.onMessage((msg) => {
      if (msg.type === 'SHOW_MOTION') {
        if (ctx.revealOverlay.isOpen()) ctx.revealOverlay.close();
        router.navigate('motion', { presentation: true });
      } else if (msg.type === 'STATE_SYNC') {
        store.state = store.load();
        applyVisualSettings();
        if (router.currentView === 'stage' && !selectionEngine.isLocked() && !ctx.revealOverlay.isOpen()) {
          renderCurrent('stage');
        }
      } else if (msg.type === 'PLAY_DRAW' && msg.draw) {
        if (ctx.revealOverlay.isOpen()) ctx.revealOverlay.close();
        store.state = store.load();
        store.state.activeMode = msg.modeId;
        tvSync.pendingRemoteDraw = msg.draw;
        router.navigate('stage', { presentation: true });
        setTimeout(() => {
          const slotBtn = Number.isInteger(msg.draw.slotNumber)
            ? mainEl.querySelector(`[data-slot-num="${msg.draw.slotNumber}"]`)
            : null;
          if (slotBtn) slotBtn.click();
          else stageController.triggerPrimaryAction();
        }, 60);
      } else if (msg.type === 'REVEAL_CLOSE') {
        if (ctx.revealOverlay.isOpen()) ctx.revealOverlay.close();
        store.state = store.load();
        if (router.currentView === 'stage') renderCurrent('stage');
      }
    });
    router.navigate(tvSync.initialTvView, { presentation: true });
  } else {
    renderCurrent('home');
  }
}

document.addEventListener('DOMContentLoaded', bootstrap);
