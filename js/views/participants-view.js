/**
 * GIFT FEST! — Participant Management View
 */

import { parseParticipantText, exportParticipantsCsv } from '../core/data-io.js';
import { escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog, promptEditParticipant } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';

let searchTerm = '';
let groupFilter = '__all__';
let statusFilter = '__all__';

export function renderParticipantsView(container, ctx) {
  const state = ctx.store.getState();
  const participants = state.participants;
  const selectedSet = new Set(state.session.selectedIds);
  const duplicates = ctx.store.getDuplicateNames();
  const groups = [...new Set(participants.map((p) => p.group).filter(Boolean))].sort();

  const total = participants.length;
  const remainingCount = participants.filter((p) => !selectedSet.has(p.id)).length;
  const selectedCount = total - remainingCount;

  const filtered = participants.filter((p) => {
    const matchesSearch = !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.group || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = groupFilter === '__all__' || (p.group || '') === groupFilter;
    const isSel = selectedSet.has(p.id);
    const matchesStatus =
      statusFilter === '__all__' ||
      (statusFilter === 'remaining' && !isSel) ||
      (statusFilter === 'selected' && isSel);
    return matchesSearch && matchesGroup && matchesStatus;
  });

  const listHtml = filtered.length === 0
    ? `
      <div class="empty-state">
        <div class="empty-state__icon">${iconSvg('users')}</div>
        <h3>${total === 0 ? 'No Participants Yet' : 'No Matching Participants'}</h3>
        <p>${total === 0
          ? 'Add guests individually, paste a list, import CSV/TXT, or load a sample roster to get started.'
          : 'Try clearing your search or changing the group filter.'}</p>
        ${total === 0 ? `<button type="button" class="btn btn--gold" id="p-load-sample">${iconSvg('users')} Load 12 Sample Guests</button>` : ''}
      </div>
    `
    : `<div class="participant-grid">${filtered
        .map((p) => {
          const isSel = selectedSet.has(p.id);
          const isDupe = duplicates.has(p.name.trim().toLowerCase());
          return `
            <div class="participant-card${isSel ? ' is-selected' : ''}" data-pid="${escapeHtml(p.id)}">
              <div class="participant-card__info">
                <div class="participant-card__name" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</div>
                <div class="participant-card__meta">
                  ${isSel
                    ? '<span class="badge badge--muted">Selected</span>'
                    : '<span class="badge badge--success">Remaining</span>'}
                  ${p.group ? `<span class="badge badge--gold">${escapeHtml(p.group)}</span>` : ''}
                  ${isDupe ? '<span class="badge badge--warning">Duplicate</span>' : ''}
                </div>
              </div>
              <div class="participant-card__actions">
                <button type="button" class="icon-btn" data-action="edit" title="Edit participant" aria-label="Edit ${escapeHtml(p.name)}">${iconSvg('edit')}</button>
                <button type="button" class="icon-btn icon-btn--danger" data-action="delete" title="Remove participant" aria-label="Remove ${escapeHtml(p.name)}">${iconSvg('trash')}</button>
              </div>
            </div>
          `;
        })
        .join('')}</div>`;

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <span class="view-eyebrow">${iconSvg('users')} Roster Management</span>
          <h1 class="view-title">Participants</h1>
          <p class="view-subtitle">Every guest receives a unique internal ID so identical names stay fair and trackable across all game modes.</p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn btn--ghost" id="p-import-btn">${iconSvg('upload')} Import CSV/TXT</button>
          <input type="file" id="p-file-input" accept=".csv,.txt,text/csv,text/plain" hidden />
          <button type="button" class="btn btn--ghost" id="p-export-btn" ${total === 0 ? 'disabled' : ''}>${iconSvg('download')} Export CSV</button>
          <button type="button" class="btn btn--gold" id="p-start-game-btn" ${remainingCount === 0 ? 'disabled' : ''}>${iconSvg('play')} Start Game</button>
        </div>
      </div>

      <section class="stat-grid" style="margin-bottom: var(--space-6);">
        <div class="stat-tile"><div class="stat-value">${total}</div><div class="stat-label">Total Participants</div></div>
        <div class="stat-tile"><div class="stat-value">${selectedCount}</div><div class="stat-label">Already Selected</div></div>
        <div class="stat-tile"><div class="stat-value">${remainingCount}</div><div class="stat-label">Remaining</div></div>
        <div class="stat-tile"><div class="stat-value">${duplicates.size}</div><div class="stat-label">Duplicate Names</div></div>
      </section>

      <div class="participants-layout">
        <aside class="stack">
          <div class="panel">
            <div class="panel-header">
              <h2 class="panel-title">${iconSvg('plus')} Add Participant</h2>
            </div>
            <form id="add-single-form" class="stack">
              <div class="field">
                <label for="single-name">Full Name</label>
                <input id="single-name" class="input" type="text" maxlength="80" placeholder="e.g. Jordan Reyes" required />
              </div>
              <div class="field">
                <label for="single-group">Group (optional)</label>
                <input id="single-group" class="input" type="text" maxlength="40" list="group-suggestions" placeholder="e.g. Marketing" />
                <datalist id="group-suggestions">${groups.map((g) => `<option value="${escapeHtml(g)}"></option>`).join('')}</datalist>
              </div>
              <button type="submit" class="btn btn--gold">${iconSvg('plus')} Add to Party</button>
            </form>
          </div>

          <div class="panel">
            <div class="panel-header">
              <h2 class="panel-title">${iconSvg('list-ordered')} Bulk Paste List</h2>
            </div>
            <form id="add-bulk-form" class="stack">
              <div class="field">
                <label for="bulk-names">One name per line (optional: Name, Group)</label>
                <textarea id="bulk-names" class="textarea" placeholder="Alex Rivera, Sales&#10;Taylor Kim, Engineering&#10;Samira Ali"></textarea>
              </div>
              <button type="submit" class="btn btn--primary">${iconSvg('upload')} Add All Lines</button>
            </form>
          </div>
        </aside>

        <section class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${iconSvg('users')} Guest List (${filtered.length}${filtered.length !== total ? ` of ${total}` : ''})</h2>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              ${total > 1 ? `<button type="button" class="btn btn--sm btn--ghost" id="p-shuffle-btn">${iconSvg('refresh')} Shuffle Order</button>` : ''}
              ${selectedCount > 0 ? `<button type="button" class="btn btn--sm btn--ghost" id="p-reset-pool-btn">${iconSvg('refresh')} Reset Pool</button>` : ''}
              ${total > 0 ? `<button type="button" class="btn btn--sm btn--danger" id="p-clear-all-btn">${iconSvg('trash')} Clear All</button>` : ''}
            </div>
          </div>

          ${duplicates.size > 0 ? `
            <div class="duplicate-banner">
              ${iconSvg('alert')}
              <span>Duplicate name${duplicates.size === 1 ? '' : 's'} detected (${[...duplicates].map(escapeHtml).join(', ')}). Each entry still has a unique ID and equal odds.</span>
            </div>
          ` : ''}

          <div class="toolbar">
            <div class="search-box">
              ${iconSvg('search')}
              <input id="p-search" class="input" type="search" placeholder="Search name or group..." value="${escapeHtml(searchTerm)}" />
            </div>
            <select id="p-group-filter" class="select" style="max-width:170px;">
              <option value="__all__">All Groups</option>
              ${groups.map((g) => `<option value="${escapeHtml(g)}" ${groupFilter === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}
            </select>
            <select id="p-status-filter" class="select" style="max-width:160px;">
              <option value="__all__" ${statusFilter === '__all__' ? 'selected' : ''}>All Status</option>
              <option value="remaining" ${statusFilter === 'remaining' ? 'selected' : ''}>Remaining</option>
              <option value="selected" ${statusFilter === 'selected' ? 'selected' : ''}>Selected</option>
            </select>
          </div>

          ${listHtml}
        </section>
      </div>
    </div>
  `;

  // Wire events
  container.querySelector('#add-single-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = container.querySelector('#single-name');
    const groupEl = container.querySelector('#single-group');
    const name = nameEl.value.trim();
    if (!name) return;
    const isDupe = participants.some((p) => p.name.toLowerCase() === name.toLowerCase());
    ctx.store.addParticipant(name, groupEl.value.trim());
    ctx.audio.sfx.click();
    showToast(
      isDupe ? `Added "${name}" (duplicate display name detected).` : `Added "${name}"!`,
      isDupe ? 'warning' : 'success',
    );
    renderParticipantsView(container, ctx);
    container.querySelector('#single-name')?.focus();
  });

  container.querySelector('#add-bulk-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = container.querySelector('#bulk-names').value;
    const entries = parseParticipantText(text);
    if (entries.length === 0) {
      showToast('Paste at least one participant name.', 'warning');
      return;
    }
    const added = ctx.store.addParticipantsBulk(entries, { randomize: true });
    ctx.audio.sfx.click();
    showToast(`Added ${added.length} participant${added.length === 1 ? '' : 's'} in randomized order!`, 'success');
    renderParticipantsView(container, ctx);
  });

  container.querySelector('#p-import-btn')?.addEventListener('click', () => {
    container.querySelector('#p-file-input')?.click();
  });

  container.querySelector('#p-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const entries = parseParticipantText(String(reader.result || ''));
      if (entries.length === 0) {
        showToast('No valid names found in that file.', 'warning');
        return;
      }
      const added = ctx.store.addParticipantsBulk(entries, { randomize: true });
      showToast(`Imported ${added.length} participant${added.length === 1 ? '' : 's'} (randomized) from ${file.name}.`, 'success');
      renderParticipantsView(container, ctx);
    };
    reader.readAsText(file);
  });

  container.querySelector('#p-export-btn')?.addEventListener('click', () => {
    exportParticipantsCsv(participants);
    showToast('Exported participants CSV.', 'success');
  });

  container.querySelector('#p-shuffle-btn')?.addEventListener('click', () => {
    ctx.store.shuffleParticipants();
    ctx.audio.sfx.click();
    showToast('Guest list order shuffled randomly!', 'success');
    renderParticipantsView(container, ctx);
  });

  container.querySelector('#p-load-sample')?.addEventListener('click', () => {
    ctx.loadSampleParticipants();
    renderParticipantsView(container, ctx);
  });

  container.querySelector('#p-start-game-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Start Gift Exchange?',
      message: `You have ${remainingCount} remaining participant${remainingCount === 1 ? '' : 's'} ready. Jump into the game modes?`,
      confirmLabel: 'Choose Game Mode',
    });
    if (ok) ctx.router.navigate('modes');
  });

  container.querySelector('#p-reset-pool-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Start Fresh Selection Pool?',
      message: 'This archives the current round and restores all participants to the active pool. Your history stays safe.',
      confirmLabel: 'Reset Pool',
    });
    if (ok) {
      ctx.store.startNewSession(true);
      showToast('All participants restored to a fresh session!', 'success');
      renderParticipantsView(container, ctx);
    }
  });

  container.querySelector('#p-clear-all-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Remove All Participants?',
      message: `Are you sure you want to delete all ${total} participants from your roster?`,
      confirmLabel: 'Delete All',
      danger: true,
    });
    if (ok) {
      for (const p of [...participants]) {
        ctx.store.removeParticipant(p.id);
      }
      showToast('All participants removed.', 'warning');
      renderParticipantsView(container, ctx);
    }
  });

  container.querySelector('#p-search')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderParticipantsView(container, ctx);
    const input = container.querySelector('#p-search');
    input?.focus();
    input?.setSelectionRange(searchTerm.length, searchTerm.length);
  });

  container.querySelector('#p-group-filter')?.addEventListener('change', (e) => {
    groupFilter = e.target.value;
    renderParticipantsView(container, ctx);
  });

  container.querySelector('#p-status-filter')?.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    renderParticipantsView(container, ctx);
  });

  container.querySelectorAll('.participant-card').forEach((card) => {
    const pid = card.getAttribute('data-pid');
    const person = participants.find((p) => p.id === pid);
    if (!person) return;

    card.querySelector('[data-action="edit"]')?.addEventListener('click', async () => {
      const updated = await promptEditParticipant(person, groups);
      if (updated) {
        ctx.store.updateParticipant(pid, updated);
        showToast(`Updated "${updated.name}".`, 'success');
        renderParticipantsView(container, ctx);
      }
    });

    card.querySelector('[data-action="delete"]')?.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Remove Participant?',
        message: `Remove "${person.name}" from the gift exchange list?`,
        confirmLabel: 'Remove',
        danger: true,
      });
      if (ok) {
        ctx.store.removeParticipant(pid);
        showToast(`Removed "${person.name}".`, 'info');
        renderParticipantsView(container, ctx);
      }
    });
  });
}
