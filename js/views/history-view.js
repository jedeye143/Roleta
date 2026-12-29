/**
 * GIFT FEST! — Selection Results & History View
 */

import { GAME_MODES } from '../core/constants.js';
import { exportHistoryCsv } from '../core/data-io.js';
import { escapeHtml, formatDateTime } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';

let searchTerm = '';
let sessionFilter = '__all__';
let modeFilter = '__all__';
const selectedHistoryIds = new Set();

export function renderHistoryView(container, ctx) {
  const state = ctx.store.getState();
  const history = state.history;
  const sessionList = [
    { id: state.session.id, label: `${state.session.label} (Current)` },
    ...state.sessions.map((s) => ({ id: s.id, label: s.label })),
  ];

  const filtered = history.filter((h) => {
    const matchesSession = sessionFilter === '__all__' || h.sessionId === sessionFilter;
    const matchesMode = modeFilter === '__all__' || h.modeId === modeFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      h.participantName.toLowerCase().includes(q) ||
      h.modeName.toLowerCase().includes(q);
    return matchesSession && matchesMode && matchesQuery;
  });

  const canUndo = history.some((h) => h.sessionId === state.session.id);
  const remaining = ctx.store.getRemainingParticipants().length;
  const visibleIds = filtered.map((h) => h.id);
  const selectedVisibleCount = visibleIds.filter((id) => selectedHistoryIds.has(id)).length;
  const allVisibleSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <span class="view-eyebrow">${iconSvg('history')} Audit Trail</span>
          <h1 class="view-title">Results &amp; History</h1>
          <p class="view-subtitle">Complete log of every random draw across your current and past party sessions.</p>
        </div>
        <div class="view-actions">
          ${selectedHistoryIds.size > 0 ? `
            <button type="button" class="btn btn--danger" id="h-delete-selected-btn">
              ${iconSvg('trash')} Delete Selected (${selectedHistoryIds.size})
            </button>
          ` : ''}
          <button type="button" class="btn btn--ghost" id="h-undo-btn" ${canUndo ? '' : 'disabled'}>${iconSvg('undo')} Undo Last</button>
          <button type="button" class="btn btn--ghost" id="h-export-btn" ${history.length === 0 ? 'disabled' : ''}>${iconSvg('download')} Export CSV</button>
          <button type="button" class="btn btn--danger" id="h-clear-btn" ${history.length === 0 ? 'disabled' : ''}>${iconSvg('trash')} Clear All</button>
        </div>
      </div>

      <section class="stat-grid" style="margin-bottom: var(--space-5);">
        <div class="stat-tile"><div class="stat-value">${history.length}</div><div class="stat-label">Total Draws Logged</div></div>
        <div class="stat-tile"><div class="stat-value">${state.session.selectedIds.length}</div><div class="stat-label">Eliminated This Session</div></div>
        <div class="stat-tile"><div class="stat-value">${remaining}</div><div class="stat-label">Still Remaining</div></div>
        <div class="stat-tile"><div class="stat-value">${sessionList.length}</div><div class="stat-label">Recorded Sessions</div></div>
      </section>

      <section class="panel">
        <div class="toolbar">
          <div class="search-box">
            ${iconSvg('search')}
            <input id="h-search" class="input" type="search" placeholder="Search participant or game mode..." value="${escapeHtml(searchTerm)}" />
          </div>
          <select id="h-mode-filter" class="select" style="max-width:210px;">
            <option value="__all__">All Game Modes</option>
            ${GAME_MODES.map((m) => `<option value="${escapeHtml(m.id)}" ${modeFilter === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
          </select>
          <select id="h-session-filter" class="select" style="max-width:240px;">
            <option value="__all__">All Sessions</option>
            ${sessionList.map((s) => `<option value="${escapeHtml(s.id)}" ${sessionFilter === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
          </select>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">
            <div class="empty-state__icon">${iconSvg('history')}</div>
            <h3>No Selections Recorded</h3>
            <p>${history.length === 0
              ? 'Play any game mode to see your winner timeline recorded here automatically.'
              : 'No history entries match your current filter.'}</p>
            ${history.length === 0 ? `<button type="button" class="btn btn--gold" id="h-go-modes">${iconSvg('play')} Go to Game Modes</button>` : ''}
          </div>
        ` : `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:42px; text-align:center;">
                    <input type="checkbox" id="h-select-all" aria-label="Select all visible history rows" ${allVisibleSelected ? 'checked' : ''} />
                  </th>
                  <th>#</th>
                  <th>Selected Participant</th>
                  <th>Game Mode</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th style="width:52px;"></th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((h) => `
                  <tr>
                    <td style="text-align:center;">
                      <input type="checkbox" class="h-row-check" data-hid="${escapeHtml(h.id)}" aria-label="Select ${escapeHtml(h.participantName)}" ${selectedHistoryIds.has(h.id) ? 'checked' : ''} />
                    </td>
                    <td><strong>#${h.selectionNumber}</strong></td>
                    <td><strong>${escapeHtml(h.participantName)}</strong></td>
                    <td>${escapeHtml(h.modeName)}${Number.isInteger(h.slotNumber) ? ` <span class="badge badge--gold">#${h.slotNumber}</span>` : ''}</td>
                    <td class="text-muted tabular">${escapeHtml(formatDateTime(h.timestamp))}</td>
                    <td>
                      <span class="badge ${h.status === 'eliminated' ? 'badge--warning' : 'badge--success'}">
                        ${h.status === 'eliminated' ? 'Removed from Pool' : 'Kept in Pool'}
                      </span>
                    </td>
                    <td style="text-align:right;">
                      <button type="button" class="icon-btn icon-btn--danger" data-delete-hid="${escapeHtml(h.id)}" title="Delete record" aria-label="Delete record for ${escapeHtml(h.participantName)}">
                        ${iconSvg('trash')}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </section>
    </div>
  `;

  container.querySelector('#h-go-modes')?.addEventListener('click', () => ctx.router.navigate('modes'));

  container.querySelector('#h-undo-btn')?.addEventListener('click', () => {
    const undone = ctx.selectionEngine.undoLast();
    if (undone) {
      ctx.audio.sfx.click();
      showToast(`Undid #${undone.selectionNumber}: ${undone.participantName}`, 'warning');
      renderHistoryView(container, ctx);
    }
  });

  container.querySelector('#h-export-btn')?.addEventListener('click', () => {
    exportHistoryCsv(history);
    showToast('Exported selection history CSV.', 'success');
  });

  container.querySelector('#h-clear-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Clear All Selection History?',
      message: 'This permanently deletes all logged selection records. Your participant list will stay intact.',
      confirmLabel: 'Clear History',
      danger: true,
    });
    if (ok) {
      selectedHistoryIds.clear();
      ctx.store.clearHistory();
      showToast('History cleared.', 'info');
      renderHistoryView(container, ctx);
    }
  });

  container.querySelector('#h-select-all')?.addEventListener('change', (e) => {
    if (e.target.checked) {
      for (const id of visibleIds) selectedHistoryIds.add(id);
    } else {
      for (const id of visibleIds) selectedHistoryIds.delete(id);
    }
    renderHistoryView(container, ctx);
  });

  container.querySelectorAll('.h-row-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      const id = chk.getAttribute('data-hid');
      if (chk.checked) selectedHistoryIds.add(id);
      else selectedHistoryIds.delete(id);
      renderHistoryView(container, ctx);
    });
  });

  container.querySelector('#h-delete-selected-btn')?.addEventListener('click', async () => {
    const count = selectedHistoryIds.size;
    if (count === 0) return;
    const ok = await confirmDialog({
      title: `Delete ${count} History Record${count === 1 ? '' : 's'}?`,
      message: 'Selected records will be removed from history, and any eliminated guests from the current session will be restored to the active pool.',
      confirmLabel: `Delete (${count})`,
      danger: true,
    });
    if (ok) {
      const deleted = ctx.store.deleteHistoryEntries([...selectedHistoryIds]);
      selectedHistoryIds.clear();
      ctx.audio.sfx.click();
      showToast(`Deleted ${deleted} history record${deleted === 1 ? '' : 's'}.`, 'info');
      renderHistoryView(container, ctx);
    }
  });

  container.querySelectorAll('[data-delete-hid]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-delete-hid');
      const ok = await confirmDialog({
        title: 'Delete History Record?',
        message: 'Remove this selection from history? If it belongs to the current session, the guest will be restored to the pool.',
        confirmLabel: 'Delete',
        danger: true,
      });
      if (ok) {
        selectedHistoryIds.delete(id);
        ctx.store.deleteHistoryEntries([id]);
        ctx.audio.sfx.click();
        showToast('History record deleted.', 'info');
        renderHistoryView(container, ctx);
      }
    });
  });

  container.querySelector('#h-search')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderHistoryView(container, ctx);
    const input = container.querySelector('#h-search');
    input?.focus();
    input?.setSelectionRange(searchTerm.length, searchTerm.length);
  });

  container.querySelector('#h-mode-filter')?.addEventListener('change', (e) => {
    modeFilter = e.target.value;
    renderHistoryView(container, ctx);
  });

  container.querySelector('#h-session-filter')?.addEventListener('change', (e) => {
    sessionFilter = e.target.value;
    renderHistoryView(container, ctx);
  });
}
