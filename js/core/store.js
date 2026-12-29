/**
 * GIFT FEST! — Persistent State Store (LocalStorage)
 * Features unique IDs, safe schema validation, corruption recovery, and pub/sub updates.
 */

import { DEFAULT_SETTINGS, STORAGE_KEY, SCHEMA_VERSION, GAME_MODES } from './constants.js';
import { generateId, shuffle } from './crypto-random.js';

function createNewSession(label = null) {
  const now = new Date();
  const defaultLabel =
    label ||
    `Party Session — ${now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
  return {
    id: generateId(),
    label: defaultLabel,
    createdAt: now.toISOString(),
    selectedIds: [], // Participant IDs removed from current pool
    openedBoxes: [], // Box numbers already picked in this session
    openedEnvelopes: [], // Envelope numbers already picked in this session
    openedBalloons: [], // Balloon numbers already picked in this session
    openedChests: [], // Treasure chest numbers already picked in this session
    historyCount: 0,
  };
}

function createInitialState() {
  return {
    version: SCHEMA_VERSION,
    participants: [], // [{ id, name, group, createdAt }]
    session: createNewSession('Main Party Session'),
    sessions: [], // Archived session summaries
    history: [], // [{ id, sessionId, selectionNumber, participantId, participantName, modeId, modeName, timestamp, status, removedFromPool }]
    secretSanta: {
      assignments: [], // [{ giverId, giverName, receiverId, receiverName }]
      generatedAt: null,
      privacyMode: true,
      revealedIds: [],
    },
    giftOrder: {
      order: [], // [{ id, name }]
      revealedCount: 0,
      confirmed: false,
      generatedAt: null,
    },
    activeMode: 'mystery-box',
    settings: structuredClone(DEFAULT_SETTINGS),
  };
}

function mergeSettings(raw, fromVersion = SCHEMA_VERSION) {
  const base = structuredClone(DEFAULT_SETTINGS);
  if (!raw || typeof raw !== 'object') return base;

  const merged = {
    ...base,
    ...raw,
    audio: {
      ...base.audio,
      ...(raw.audio && typeof raw.audio === 'object' ? raw.audio : {}),
    },
  };

  if (fromVersion < 2 || merged.theme === 'classic-christmas') {
    merged.theme = 'thanksgiving-blue';
  }
  if (!Array.isArray(merged.enabledModes) || merged.enabledModes.length === 0) {
    merged.enabledModes = GAME_MODES.map((m) => m.id);
  } else {
    // Auto-enable newly introduced game modes for existing saved profiles
    for (const m of GAME_MODES) {
      if (!merged.enabledModes.includes(m.id)) {
        merged.enabledModes.push(m.id);
      }
    }
  }
  return merged;
}

function sanitizeState(raw) {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') return fallback;

  const participants = Array.isArray(raw.participants)
    ? raw.participants
      .filter((p) => p && typeof p.name === 'string' && p.name.trim())
      .map((p) => ({
        id: typeof p.id === 'string' && p.id ? p.id : generateId(),
        name: p.name.trim().slice(0, 80),
        group: typeof p.group === 'string' ? p.group.trim().slice(0, 40) : '',
        createdAt: p.createdAt || new Date().toISOString(),
      }))
    : [];

  const validIds = new Set(participants.map((p) => p.id));
  const sessionRaw = raw.session && typeof raw.session === 'object' ? raw.session : fallback.session;
  const selectedIds = Array.isArray(sessionRaw.selectedIds)
    ? [...new Set(sessionRaw.selectedIds.filter((id) => validIds.has(id)))]
    : [];

  const history = Array.isArray(raw.history)
    ? raw.history.filter((h) => h && typeof h.participantName === 'string')
    : [];

  const openedBoxes = Array.isArray(sessionRaw.openedBoxes)
    ? [...new Set(sessionRaw.openedBoxes.filter((n) => Number.isInteger(n) && n > 0))]
    : [];
  const openedEnvelopes = Array.isArray(sessionRaw.openedEnvelopes)
    ? [...new Set(sessionRaw.openedEnvelopes.filter((n) => Number.isInteger(n) && n > 0))]
    : [];

  const openedBalloons = Array.isArray(sessionRaw.openedBalloons)
    ? [...new Set(sessionRaw.openedBalloons.filter((n) => Number.isInteger(n) && n > 0))]
    : [];

  const openedChests = Array.isArray(sessionRaw.openedChests)
    ? [...new Set(sessionRaw.openedChests.filter((n) => Number.isInteger(n) && n > 0))]
    : [];

  return {
    version: SCHEMA_VERSION,
    participants,
    session: {
      id: typeof sessionRaw.id === 'string' ? sessionRaw.id : generateId(),
      label: typeof sessionRaw.label === 'string' ? sessionRaw.label : 'Main Party Session',
      createdAt: sessionRaw.createdAt || new Date().toISOString(),
      selectedIds,
      openedBoxes,
      openedEnvelopes,
      openedBalloons,
      openedChests,
      historyCount: Number.isFinite(sessionRaw.historyCount)
        ? sessionRaw.historyCount
        : history.filter((h) => h.sessionId === sessionRaw.id).length,
    },
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    history,
    secretSanta: {
      assignments: Array.isArray(raw.secretSanta?.assignments) ? raw.secretSanta.assignments : [],
      generatedAt: raw.secretSanta?.generatedAt || null,
      privacyMode: raw.secretSanta?.privacyMode !== false,
      revealedIds: Array.isArray(raw.secretSanta?.revealedIds) ? raw.secretSanta.revealedIds : [],
    },
    giftOrder: {
      order: Array.isArray(raw.giftOrder?.order) ? raw.giftOrder.order : [],
      revealedCount: Number.isFinite(raw.giftOrder?.revealedCount) ? raw.giftOrder.revealedCount : 0,
      confirmed: Boolean(raw.giftOrder?.confirmed),
      generatedAt: raw.giftOrder?.generatedAt || null,
    },
    activeMode: GAME_MODES.some((m) => m.id === raw.activeMode) ? raw.activeMode : 'mystery-box',
    settings: mergeSettings(raw.settings, Number(raw.version) || 1),
  };
}

export class AppStore {
  constructor() {
    this.listeners = new Set();
    this.recoveredFromError = false;
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch {
      this.recoveredFromError = true;
      return createInitialState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // LocalStorage quota or privacy restriction; keep running in memory.
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(changeType = 'update') {
    this.save();
    for (const listener of this.listeners) {
      listener(this.state, changeType);
    }
  }

  getState() {
    return this.state;
  }

  getRemainingParticipants() {
    const selectedSet = new Set(this.state.session.selectedIds);
    return this.state.participants.filter((p) => !selectedSet.has(p.id));
  }

  getDuplicateNames() {
    const counts = new Map();
    for (const p of this.state.participants) {
      const key = p.name.trim().toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const dupes = new Set();
    for (const [name, count] of counts.entries()) {
      if (count > 1) dupes.add(name);
    }
    return dupes;
  }

  addParticipant(name, group = '') {
    const trimmed = String(name || '').trim().slice(0, 80);
    if (!trimmed) return null;
    const entry = {
      id: generateId(),
      name: trimmed,
      group: String(group || '').trim().slice(0, 40),
      createdAt: new Date().toISOString(),
    };
    this.state.participants.push(entry);
    this.emit('participants');
    return entry;
  }

  addParticipantsBulk(entries, { randomize = true } = {}) {
    const prepared = [];
    for (const item of entries) {
      const name = (typeof item === 'string' ? item : item?.name || '').trim().slice(0, 80);
      if (!name) continue;
      const group = (typeof item === 'object' && item?.group ? String(item.group) : '').trim().slice(0, 40);
      prepared.push({
        id: generateId(),
        name,
        group,
        createdAt: new Date().toISOString(),
      });
    }
    if (prepared.length === 0) return [];
    const finalBatch = randomize ? shuffle(prepared) : prepared;
    this.state.participants.push(...finalBatch);
    this.emit('participants');
    return finalBatch;
  }

  shuffleParticipants() {
    if (this.state.participants.length < 2) return;
    this.state.participants = shuffle(this.state.participants);
    this.emit('participants');
  }

  getAvailableSlotNumbers(modeId, remainingCount) {
    const total = Math.max(this.state.participants.length, remainingCount);
    const slotKey =
      modeId === 'mystery-box'
        ? 'openedBoxes'
        : modeId === 'mystery-envelope'
          ? 'openedEnvelopes'
          : modeId === 'balloon-pop'
            ? 'openedBalloons'
            : 'openedChests';
    const opened = new Set(this.state.session[slotKey] || []);
    const available = [];
    for (let n = 1; n <= total; n += 1) {
      if (!opened.has(n)) available.push(n);
    }
    let nextNum = total + 1;
    while (available.length < remainingCount) {
      if (!opened.has(nextNum)) available.push(nextNum);
      nextNum += 1;
    }
    return available.slice(0, remainingCount);
  }

  updateParticipant(id, updates) {
    const p = this.state.participants.find((item) => item.id === id);
    if (!p) return false;
    if (typeof updates.name === 'string' && updates.name.trim()) {
      p.name = updates.name.trim().slice(0, 80);
    }
    if (typeof updates.group === 'string') {
      p.group = updates.group.trim().slice(0, 40);
    }
    this.emit('participants');
    return true;
  }

  removeParticipant(id) {
    const idx = this.state.participants.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    this.state.participants.splice(idx, 1);
    this.state.session.selectedIds = this.state.session.selectedIds.filter((sid) => sid !== id);
    this.emit('participants');
    return true;
  }

  recordSelection(entry) {
    this.state.history.unshift(entry);
    this.state.session.historyCount += 1;
    if (entry.removedFromPool && !this.state.session.selectedIds.includes(entry.participantId)) {
      this.state.session.selectedIds.push(entry.participantId);
    }
    if (entry.removedFromPool && Number.isInteger(entry.slotNumber)) {
      if (entry.modeId === 'mystery-box') {
        if (!Array.isArray(this.state.session.openedBoxes)) this.state.session.openedBoxes = [];
        if (!this.state.session.openedBoxes.includes(entry.slotNumber)) {
          this.state.session.openedBoxes.push(entry.slotNumber);
        }
      } else if (entry.modeId === 'mystery-envelope') {
        if (!Array.isArray(this.state.session.openedEnvelopes)) this.state.session.openedEnvelopes = [];
        if (!this.state.session.openedEnvelopes.includes(entry.slotNumber)) {
          this.state.session.openedEnvelopes.push(entry.slotNumber);
        }
      } else if (entry.modeId === 'balloon-pop') {
        if (!Array.isArray(this.state.session.openedBalloons)) this.state.session.openedBalloons = [];
        if (!this.state.session.openedBalloons.includes(entry.slotNumber)) {
          this.state.session.openedBalloons.push(entry.slotNumber);
        }
      } else if (entry.modeId === 'treasure-chest') {
        if (!Array.isArray(this.state.session.openedChests)) this.state.session.openedChests = [];
        if (!this.state.session.openedChests.includes(entry.slotNumber)) {
          this.state.session.openedChests.push(entry.slotNumber);
        }
      }
    }
    this.emit('selection');
  }

  undoLastSelection() {
    const idx = this.state.history.findIndex((h) => h.sessionId === this.state.session.id);
    if (idx === -1) return null;
    const [removed] = this.state.history.splice(idx, 1);
    this.state.session.historyCount = Math.max(0, this.state.session.historyCount - 1);

    if (removed.removedFromPool) {
      // Only restore if no other eliminated history record for same ID exists in this session
      const stillEliminated = this.state.history.some(
        (h) =>
          h.sessionId === this.state.session.id &&
          h.participantId === removed.participantId &&
          h.removedFromPool,
      );
      if (!stillEliminated) {
        this.state.session.selectedIds = this.state.session.selectedIds.filter(
          (id) => id !== removed.participantId,
        );
      }
      if (Number.isInteger(removed.slotNumber)) {
        if (removed.modeId === 'mystery-box' && Array.isArray(this.state.session.openedBoxes)) {
          this.state.session.openedBoxes = this.state.session.openedBoxes.filter(
            (n) => n !== removed.slotNumber,
          );
        } else if (removed.modeId === 'mystery-envelope' && Array.isArray(this.state.session.openedEnvelopes)) {
          this.state.session.openedEnvelopes = this.state.session.openedEnvelopes.filter(
            (n) => n !== removed.slotNumber,
          );
        } else if (removed.modeId === 'balloon-pop' && Array.isArray(this.state.session.openedBalloons)) {
          this.state.session.openedBalloons = this.state.session.openedBalloons.filter(
            (n) => n !== removed.slotNumber,
          );
        } else if (removed.modeId === 'treasure-chest' && Array.isArray(this.state.session.openedChests)) {
          this.state.session.openedChests = this.state.session.openedChests.filter(
            (n) => n !== removed.slotNumber,
          );
        }
      }
    }
    this.emit('selection');
    return removed;
  }

  startNewSession(archiveCurrent = true) {
    if (archiveCurrent && this.state.session.historyCount > 0) {
      this.state.sessions.unshift({
        id: this.state.session.id,
        label: this.state.session.label,
        createdAt: this.state.session.createdAt,
        endedAt: new Date().toISOString(),
        draws: this.state.session.historyCount,
      });
    }
    this.state.session = createNewSession();
    this.emit('session');
  }

  clearHistory() {
    this.state.history = [];
    this.state.sessions = [];
    this.state.session.historyCount = 0;
    this.emit('history');
  }

  deleteHistoryEntries(entryIds) {
    const idSet = new Set(entryIds);
    if (idSet.size === 0) return 0;

    const currentSessionId = this.state.session.id;
    const removedCurrent = [];
    const kept = [];

    for (const entry of this.state.history) {
      if (idSet.has(entry.id)) {
        if (entry.sessionId === currentSessionId) {
          removedCurrent.push(entry);
        }
      } else {
        kept.push(entry);
      }
    }

    const deletedCount = this.state.history.length - kept.length;
    if (deletedCount === 0) return 0;

    this.state.history = kept;
    this.state.session.historyCount = kept.filter((h) => h.sessionId === currentSessionId).length;

    for (const rem of removedCurrent) {
      if (!rem.removedFromPool) continue;
      const stillEliminated = kept.some(
        (h) => h.sessionId === currentSessionId && h.participantId === rem.participantId && h.removedFromPool,
      );
      if (!stillEliminated) {
        this.state.session.selectedIds = this.state.session.selectedIds.filter(
          (id) => id !== rem.participantId,
        );
      }
      if (Number.isInteger(rem.slotNumber)) {
        if (rem.modeId === 'mystery-box' && Array.isArray(this.state.session.openedBoxes)) {
          this.state.session.openedBoxes = this.state.session.openedBoxes.filter((n) => n !== rem.slotNumber);
        } else if (rem.modeId === 'mystery-envelope' && Array.isArray(this.state.session.openedEnvelopes)) {
          this.state.session.openedEnvelopes = this.state.session.openedEnvelopes.filter((n) => n !== rem.slotNumber);
        } else if (rem.modeId === 'balloon-pop' && Array.isArray(this.state.session.openedBalloons)) {
          this.state.session.openedBalloons = this.state.session.openedBalloons.filter((n) => n !== rem.slotNumber);
        } else if (rem.modeId === 'treasure-chest' && Array.isArray(this.state.session.openedChests)) {
          this.state.session.openedChests = this.state.session.openedChests.filter((n) => n !== rem.slotNumber);
        }
      }
    }

    this.emit('history');
    return deletedCount;
  }

  setSecretSanta(assignments) {
    this.state.secretSanta = {
      ...this.state.secretSanta,
      assignments,
      generatedAt: new Date().toISOString(),
      revealedIds: [],
    };
    this.emit('secret-santa');
  }

  toggleSecretSantaPrivacy(enabled) {
    this.state.secretSanta.privacyMode = Boolean(enabled);
    this.emit('secret-santa');
  }

  markSecretSantaRevealed(giverId) {
    if (!this.state.secretSanta.revealedIds.includes(giverId)) {
      this.state.secretSanta.revealedIds.push(giverId);
      this.emit('secret-santa');
    }
  }

  setGiftOrder(orderList) {
    this.state.giftOrder = {
      order: orderList.map((p) => ({ id: p.id, name: p.name })),
      revealedCount: 0,
      confirmed: false,
      generatedAt: new Date().toISOString(),
    };
    this.emit('gift-order');
  }

  revealNextGiftOrder() {
    if (this.state.giftOrder.revealedCount < this.state.giftOrder.order.length) {
      this.state.giftOrder.revealedCount += 1;
      this.emit('gift-order');
    }
  }

  revealAllGiftOrder() {
    this.state.giftOrder.revealedCount = this.state.giftOrder.order.length;
    this.emit('gift-order');
  }

  confirmGiftOrder() {
    this.state.giftOrder.confirmed = true;
    this.emit('gift-order');
  }

  setActiveMode(modeId) {
    if (!GAME_MODES.some((m) => m.id === modeId)) return;
    this.state.activeMode = modeId;
    this.emit('mode');
  }

  updateSettings(partial) {
    this.state.settings = mergeSettings({
      ...this.state.settings,
      ...partial,
      audio: {
        ...this.state.settings.audio,
        ...(partial.audio || {}),
      },
    });
    this.emit('settings');
  }

  importFullBackup(rawState) {
    this.state = sanitizeState(rawState);
    this.emit('import');
  }

  resetAll() {
    this.state = createInitialState();
    this.emit('reset');
  }
}
