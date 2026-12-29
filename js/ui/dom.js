/**
 * GIFT FEST! — Safe DOM & Formatting Helpers
 */

/**
 * Escapes arbitrary strings before interpolating into HTML templates (XSS protection).
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats an ISO timestamp into a readable local date/time string.
 * @param {string} iso
 */
export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Promise-based delay helper.
 * @param {number} ms
 */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Returns the effective animation speed scale based on user settings.
 * @param {import('../core/store.js').AppStore} store
 */
export function getAnimScale(store) {
  const intensity = store.getState().settings.animationIntensity;
  if (intensity === 'reduced') return 0.12;
  if (intensity === 'high') return 1.1;
  return 1;
}
