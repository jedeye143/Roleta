/**
 * GIFT FEST! — Centralized Random Selection Engine
 * All six game modes draw exclusively through this engine BEFORE animating.
 */

import { generateId, pickRandom } from './crypto-random.js';
import { GAME_MODES } from './constants.js';

export class SelectionEngine {
  /**
   * @param {import('./store.js').AppStore} store
   */
  constructor(store, tvSync = null) {
    this.store = store;
    this.tvSync = tvSync;
    this.locked = false;
    this.lastPendingWinner = null;
  }

  /**
   * Formats a participant's display name according to settings.
   * @param {string} rawName
   * @returns {string}
   */
  formatName(rawName) {
    const format = this.store.getState().settings.nameFormat;
    const clean = String(rawName || '').trim();
    if (format === 'uppercase') return clean.toUpperCase();
    if (format === 'first-initial') {
      const parts = clean.split(/\s+/);
      if (parts.length < 2) return clean;
      return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
    }
    return clean;
  }

  /**
   * Returns all participants still eligible in the active pool.
   */
  getRemainingPool() {
    return this.store.getRemainingParticipants();
  }

  /**
   * Returns true if a selection animation is currently running.
   */
  isLocked() {
    return this.locked;
  }

  lock() {
    this.locked = true;
  }

  unlock() {
    this.locked = false;
  }

  /**
   * Fairly draws the next participant using CSPRNG.
   * Does NOT commit elimination automatically if behavior is 'manual'.
   * @param {string} modeId
   * @returns {{ ok: true, participant: object, poolIndex: number, poolSnapshot: object[], selectionNumber: number, entryId: string, behavior: string } | { ok: false, reason: string }}
   */
  draw(modeId, options = {}) {
    if (this.locked) {
      return { ok: false, reason: 'busy' };
    }

    // If running inside a synced TV display window, replay the host's exact fair draw
    const remote = this.tvSync?.consumeRemoteDraw();
    if (remote) {
      this.locked = true;
      this.lastPendingWinner = remote;
      return remote;
    }

    const state = this.store.getState();
    const pool = this.getRemainingPool();
    if (pool.length === 0) {
      return { ok: false, reason: 'empty' };
    }

    this.locked = true;
    const { item: participant, index: poolIndex } = pickRandom(pool);
    const modeMeta = GAME_MODES.find((m) => m.id === modeId);
    const behavior = state.settings.selectionBehavior;
    const entryId = generateId();
    const selectionNumber = state.session.historyCount + 1;
    const slotNumber = Number.isInteger(options.slotNumber) ? options.slotNumber : null;

    const result = {
      ok: true,
      participant,
      displayName: this.formatName(participant.name),
      poolIndex,
      poolSnapshot: pool.slice(),
      modeId,
      modeName: modeMeta ? modeMeta.name : modeId,
      selectionNumber,
      slotNumber,
      entryId,
      behavior,
      timestamp: new Date().toISOString(),
    };

    this.lastPendingWinner = result;
    this.tvSync?.send({ type: 'PLAY_DRAW', modeId, draw: result });
    return result;
  }

  /**
   * Commits a drawn result to history and optionally removes the participant from the pool.
   * @param {object} drawResult
   * @param {boolean} removeFromPool
   */
  commit(drawResult, removeFromPool) {
    if (!drawResult) return;

    const status = removeFromPool ? 'eliminated' : 'kept';
    this.store.recordSelection({
      id: drawResult.entryId,
      sessionId: this.store.getState().session.id,
      selectionNumber: drawResult.selectionNumber,
      slotNumber: drawResult.slotNumber ?? null,
      participantId: drawResult.participant.id,
      participantName: drawResult.participant.name,
      modeId: drawResult.modeId,
      modeName: drawResult.modeName,
      timestamp: drawResult.timestamp,
      status,
      removedFromPool: removeFromPool,
    });

    this.lastPendingWinner = null;
  }

  /**
   * Cancels a pending draw without altering the pool or history.
   */
  cancelPending() {
    this.lastPendingWinner = null;
    this.locked = false;
  }

  /**
   * Undoes the most recent selection in the current session.
   * Restores the participant to the active pool if they had been eliminated.
   */
  undoLast() {
    return this.store.undoLastSelection();
  }
}
