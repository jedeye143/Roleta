/**
 * GIFT FEST! — Non-Intrusive Toast Notifications
 */

import { iconSvg } from './icons.js';

const ICON_BY_TYPE = {
  info: 'info',
  success: 'check',
  warning: 'alert',
  danger: 'alert',
};

export function showToast(message, type = 'info', duration = 3000) {
  const region = document.getElementById('toast-region');
  if (!region) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `${iconSvg(ICON_BY_TYPE[type] || 'info')}<span></span>`;
  toast.querySelector('span').textContent = message;
  region.appendChild(toast);

  // Keep toast stack clean
  while (region.children.length > 4) {
    region.firstElementChild?.remove();
  }

  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 240);
  }, duration);
}
