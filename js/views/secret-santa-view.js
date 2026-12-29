/**
 * GIFT FEST! — Secret Gifter Assignment View
 * Guaranteed valid derangement: everyone gives 1, receives 1, zero self-assignments, zero duplicates.
 */

import { generateDerangement } from '../core/crypto-random.js';
import { exportSecretSantaCsv } from '../core/data-io.js';
import { escapeHtml, formatDateTime } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog, openModal } from '../ui/modal.js';
import { printSecretSanta } from '../ui/print-helper.js';
import { showToast } from '../ui/toast.js';

export function renderSecretSantaView(container, ctx) {
  const state = ctx.store.getState();
  const participants = state.participants;
  const santa = state.secretSanta;
  const assignments = santa.assignments;
  const privacyMode = santa.privacyMode;
  const revealedSet = new Set(santa.revealedIds || []);

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <span class="view-eyebrow">${iconSvg('shield')} Valid Derangement Engine</span>
          <h1 class="view-title">Secret Gifter</h1>
          <p class="view-subtitle">
            Assigns every participant another guest to gift. Zero self-assignments, zero duplicates,
            completely separate from the regular elimination pool.
          </p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn btn--gold" id="ss-generate-btn" ${participants.length < 2 ? 'disabled' : ''}>
            ${iconSvg('refresh')} ${assignments.length > 0 ? 'Regenerate Pairs' : 'Generate Assignments'}
          </button>
          <button type="button" class="btn btn--ghost" id="ss-export-btn" ${assignments.length === 0 ? 'disabled' : ''}>${iconSvg('download')} Export CSV</button>
          <button type="button" class="btn btn--ghost" id="ss-print-btn" ${assignments.length === 0 ? 'disabled' : ''}>${iconSvg('printer')} Print Host Copy</button>
        </div>
      </div>

      ${participants.length < 2 ? `
        <div class="panel">
          <div class="empty-state">
            <div class="empty-state__icon">${iconSvg('users')}</div>
            <h3>Need at Least 2 Participants</h3>
            <p>Add two or more participants in your guest list to generate Secret Gifter pairings.</p>
            <button type="button" class="btn btn--gold" id="ss-go-participants">${iconSvg('plus')} Manage Participants</button>
          </div>
        </div>
      ` : `
        <div class="privacy-banner">
          <div>
            <strong>${privacyMode ? 'Privacy Mode Active' : 'Host Reveal Mode (All Visible)'}</strong>
            <div class="text-muted" style="font-size:0.86rem;">
              ${privacyMode
                ? 'Assignments are hidden so you can keep the projector on safely. Guests tap their own card to peek privately.'
                : 'Caution: All receivers are currently visible on screen. Turn on Privacy Mode before projecting.'}
            </div>
          </div>
          <label style="display:inline-flex; align-items:center; gap:0.6rem; cursor:pointer;">
            <span style="font-size:0.88rem; font-weight:600;">Privacy Mode</span>
            <span class="toggle">
              <input type="checkbox" id="ss-privacy-toggle" ${privacyMode ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </span>
          </label>
        </div>

        ${assignments.length === 0 ? `
          <div class="panel">
            <div class="empty-state">
              <div class="empty-state__icon">${iconSvg('shield')}</div>
              <h3>Ready to Pair ${participants.length} Participants</h3>
              <p>Click <strong>Generate Assignments</strong> to compute a fair, mathematically valid Secret Gifter derangement.</p>
              <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="ss-generate-cta">${iconSvg('shield')} Generate Assignments</button>
            </div>
          </div>
        ` : `
          <div class="panel" style="margin-bottom: var(--space-4);">
            <div class="panel-header" style="margin-bottom:0;">
              <div>
                <span class="badge badge--success">${iconSvg('check')} Valid derangement verified (${assignments.length} pairs)</span>
                <span class="text-muted" style="font-size:0.84rem; margin-left:0.5rem;">Generated ${escapeHtml(formatDateTime(santa.generatedAt))}</span>
              </div>
              <span class="text-muted" style="font-size:0.84rem;">${revealedSet.size} / ${assignments.length} privately viewed</span>
            </div>
          </div>

          <div class="santa-grid">
            ${assignments.map((a) => `
              <div class="santa-card">
                <div>
                  <div class="santa-card__giver">Secret Gifter For</div>
                  <div class="santa-card__name">${escapeHtml(a.giverName)}</div>
                </div>
                <div class="santa-card__match${privacyMode ? ' is-masked' : ''}">
                  ${privacyMode ? 'Hidden for Privacy' : `→ ${escapeHtml(a.receiverName)}`}
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                  <button type="button" class="btn btn--sm ${revealedSet.has(a.giverId) ? 'btn--ghost' : 'btn--gold'}" style="flex:1;" data-peek="${escapeHtml(a.giverId)}">
                    ${iconSvg('eye')} ${revealedSet.has(a.giverId) ? 'Peek Again' : 'Private Reveal'}
                  </button>
                  ${revealedSet.has(a.giverId) ? `<span class="badge badge--success" title="Already viewed">${iconSvg('check')}</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      `}
    </div>
  `;

  container.querySelector('#ss-go-participants')?.addEventListener('click', () => ctx.router.navigate('participants'));

  const handleGenerate = async () => {
    if (assignments.length > 0) {
      const ok = await confirmDialog({
        title: 'Regenerate Secret Gifter Assignments?',
        message: 'This replaces the current pairings with a brand-new random derangement.',
        confirmLabel: 'Regenerate',
      });
      if (!ok) return;
    }
    const pairs = generateDerangement(participants);
    ctx.store.setSecretSanta(pairs);
    ctx.audio.sfx.winnerFanfare();
    ctx.celebration.burstConfetti(70);
    showToast(`Generated ${pairs.length} valid Secret Gifter pairs!`, 'success');
    renderSecretSantaView(container, ctx);
  };

  container.querySelector('#ss-generate-btn')?.addEventListener('click', handleGenerate);
  container.querySelector('#ss-generate-cta')?.addEventListener('click', handleGenerate);

  container.querySelector('#ss-privacy-toggle')?.addEventListener('change', (e) => {
    ctx.store.toggleSecretSantaPrivacy(e.target.checked);
    renderSecretSantaView(container, ctx);
  });

  container.querySelector('#ss-export-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Export Secret Gifter CSV?',
      message: 'The downloaded CSV contains all giver-to-receiver pairings. Keep it private!',
      confirmLabel: 'Export Host Copy',
    });
    if (ok) {
      exportSecretSantaCsv(assignments);
      showToast('Secret Gifter CSV exported.', 'success');
    }
  });

  container.querySelector('#ss-print-btn')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Print Confidential Host List?',
      message: 'This will display all Secret Gifter pairings for printing.',
      confirmLabel: 'Print List',
    });
    if (ok) printSecretSanta(assignments);
  });

  container.querySelectorAll('[data-peek]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const gid = btn.getAttribute('data-peek');
      const pair = assignments.find((a) => a.giverId === gid);
      if (!pair) return;
      ctx.audio.sfx.envelopeOpen();
      await openModal({
        title: `Private Reveal — ${pair.giverName}`,
        bodyHtml: `
          <div style="text-align:center; padding: 1rem 0;">
            <p class="text-muted" style="margin-bottom:0.75rem;">Make sure only <strong>${escapeHtml(pair.giverName)}</strong> is looking at the screen!</p>
            <div style="padding:1.25rem; border-radius:14px; background-color:var(--accent-gold-dim); border:2px solid var(--accent-gold); font-family:var(--font-display); font-size:2rem; color:var(--accent-gold-strong);">
              ${escapeHtml(pair.receiverName)}
            </div>
            <p class="text-muted" style="font-size:0.84rem; margin-top:0.85rem;">Tap Close before handing the device back.</p>
          </div>
        `,
        buttons: [{ label: 'Hide & Close', variant: 'gold', value: true }],
      });
      ctx.store.markSecretSantaRevealed(gid);
      renderSecretSantaView(container, ctx);
    });
  });
}
