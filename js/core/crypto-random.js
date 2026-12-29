/**
 * GIFT FEST! — Cryptographically Fair Random Number & Combinatorics Engine
 * Uses crypto.getRandomValues() with rejection sampling to guarantee zero modulo bias.
 */

/**
 * Generates a unique identifier string even on older contexts.
 * @returns {string}
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Returns a uniformly random integer in [0, max - 1].
 * Uses rejection sampling to eliminate modulo bias.
 * @param {number} max Exclusive upper bound (must be positive integer)
 * @returns {number}
 */
export function randomInt(max) {
  if (!Number.isInteger(max) || max <= 0) {
    throw new RangeError(`randomInt expected positive integer, received ${max}`);
  }
  if (max === 1) return 0;

  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const uint32Range = 0x100000000; // 2^32
    const limit = uint32Range - (uint32Range % max);
    const buffer = new Uint32Array(1);
    let value;
    do {
      crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % max;
  }

  return Math.floor(Math.random() * max);
}

/**
 * Returns a new uniformly shuffled copy of an array using Fisher-Yates.
 * @template T
 * @param {T[]} list
 * @returns {T[]}
 */
export function shuffle(list) {
  const result = list.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Picks one element uniformly at random from a non-empty array.
 * @template T
 * @param {T[]} list
 * @returns {{ item: T, index: number }}
 */
export function pickRandom(list) {
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Cannot pick from an empty list.');
  }
  const index = randomInt(list.length);
  return { item: list[index], index };
}

/**
 * Generates a uniformly random valid derangement for Secret Gifter assignments:
 * - Every participant gives exactly 1 gift.
 * - Every participant receives exactly 1 gift.
 * - Nobody is assigned to themselves.
 * - Zero duplicate receivers.
 *
 * Uses rejection sampling over Fisher-Yates shuffles (expected ~2.718 attempts),
 * with a guaranteed Sattolo-cycle fallback only if attempts exceed a generous cap.
 * @param {Array<{ id: string, name: string }>} participants
 * @returns {Array<{ giverId: string, giverName: string, receiverId: string, receiverName: string }>}
 */
export function generateDerangement(participants) {
  const n = participants.length;
  if (n < 2) {
    throw new Error('At least 2 participants are required for Secret Gifter.');
  }

  let receivers = null;
  const maxAttempts = 200;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = shuffle(participants);
    let valid = true;
    for (let i = 0; i < n; i += 1) {
      if (candidate[i].id === participants[i].id) {
        valid = false;
        break;
      }
    }
    if (valid) {
      receivers = candidate;
      break;
    }
  }

  // Mathematically guaranteed fallback using Sattolo's single-cycle algorithm
  if (!receivers) {
    receivers = participants.slice();
    for (let i = n - 1; i > 0; i -= 1) {
      const j = randomInt(i);
      [receivers[i], receivers[j]] = [receivers[j], receivers[i]];
    }
  }

  return participants.map((giver, idx) => ({
    giverId: giver.id,
    giverName: giver.name,
    receiverId: receivers[idx].id,
    receiverName: receivers[idx].name,
  }));
}
