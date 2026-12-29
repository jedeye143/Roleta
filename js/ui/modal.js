/**
 * GIFT FEST! — Accessible Modal & Confirmation Dialog System
 */

import { escapeHtml } from './dom.js';

/**
 * Opens a modal dialog.
 * @param {{ title: string, bodyHtml?: string, bodyText?: string, wide?: boolean, buttons: Array<{ label: string, variant?: string, value: any }> }} opts
 * @returns {Promise<any>} Resolves with the clicked button's value (or null if dismissed).
 */
export function openModal({ title, bodyHtml = '', bodyText = '', wide = false, buttons = [] }) {
  const root = document.getElementById('modal-root');
  if (!root) return Promise.resolve(null);

  return new Promise((resolve) => {
    const dialog = document.createElement('div');
    dialog.className = `modal-dialog${wide ? ' modal-dialog--wide' : ''}`;
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const titleEl = document.createElement('h3');
    titleEl.className = 'modal-title';
    titleEl.textContent = title;

    const bodyEl = document.createElement('div');
    bodyEl.className = 'modal-body';
    if (bodyHtml) {
      bodyEl.innerHTML = bodyHtml;
    } else {
      bodyEl.textContent = bodyText;
    }

    const footerEl = document.createElement('div');
    footerEl.className = 'modal-footer';

    const close = (val) => {
      document.removeEventListener('keydown', onKey);
      root.innerHTML = '';
      root.hidden = true;
      resolve(val);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') close(null);
    };

    for (const btnCfg of buttons) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn--${btnCfg.variant || 'ghost'}`;
      btn.textContent = btnCfg.label;
      btn.addEventListener('click', () => {
        if (typeof btnCfg.onClick === 'function') {
          const result = btnCfg.onClick(dialog);
          if (result === false) return;
          close(result !== undefined ? result : btnCfg.value);
        } else {
          close(btnCfg.value);
        }
      });
      footerEl.appendChild(btn);
    }

    dialog.append(titleEl, bodyEl, footerEl);
    root.innerHTML = '';
    root.appendChild(dialog);
    root.hidden = false;

    root.onclick = (e) => {
      if (e.target === root) close(null);
    };
    document.addEventListener('keydown', onKey);

    const focusTarget = dialog.querySelector('input, textarea, select') || footerEl.lastElementChild;
    focusTarget?.focus();
  });
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return openModal({
    title,
    bodyText: message,
    buttons: [
      { label: cancelLabel, variant: 'ghost', value: false },
      { label: confirmLabel, variant: danger ? 'danger' : 'gold', value: true },
    ],
  }).then((res) => res === true);
}

export function promptEditParticipant(participant, existingGroups = []) {
  const optionsHtml = existingGroups
    .map((g) => `<option value="${escapeHtml(g)}"></option>`)
    .join('');

  return openModal({
    title: 'Edit Participant',
    bodyHtml: `
      <div class="stack">
        <div class="field">
          <label for="edit-p-name">Participant Name</label>
          <input id="edit-p-name" class="input" type="text" maxlength="80" value="${escapeHtml(participant.name)}" />
        </div>
        <div class="field">
          <label for="edit-p-group">Group (optional)</label>
          <input id="edit-p-group" class="input" type="text" maxlength="40" list="edit-groups-list" value="${escapeHtml(participant.group || '')}" />
          <datalist id="edit-groups-list">${optionsHtml}</datalist>
        </div>
      </div>
    `,
    buttons: [
      { label: 'Cancel', variant: 'ghost', value: null },
      {
        label: 'Save Changes',
        variant: 'gold',
        onClick: (dialog) => {
          const nameInput = dialog.querySelector('#edit-p-name');
          const groupInput = dialog.querySelector('#edit-p-group');
          const name = nameInput.value.trim();
          if (!name) {
            nameInput.focus();
            return false;
          }
          return { name, group: groupInput.value.trim() };
        },
      },
    ],
  });
}
