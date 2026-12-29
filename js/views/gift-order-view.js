/**
 * GIFT FEST! — Gift Order Randomizer View
 * Uses a separate session from the 6 elimination game modes.
 */

import { shuffle } from '../core/crypto-random.js';
import { escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog } from '../ui/modal.js';
import { printGiftOrder } from '../ui/print-helper.js';
import { showToast } from '../ui/toast.js';

export function renderGiftOrderView(container, ctx) {
  const state = ctx.store.getState();
  const participants = state.participants;
  const orderState = state.giftOrder;
  const order = orderState.order;
  const revealedCount = Math.min(orderState.revealedCount, order.length);
  const currentPerson = revealedCount > 0 ? order[revealedCount - 1] : null;
  const allRevealed = order.length > 0 && revealedCount >= order.length;

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <span class="view-eyebrow">${iconSvg('list-ordered')} Turn Sequence</span>
          <h1 class="view-title">Gift Order Randomizer</h1>
          <p class="view-subtitle">
            Determine the official picking order for your gift exchange in a separate session.
            Reveal turns one at a time for extra suspense!
          </p>
        </div>
        <div class="view-actions">
          <button type="button" class="btn btn--ghost" id="go-shuffle-btn" ${participants.length === 0 ? 'disabled' : ''}>
            ${iconSvg('refresh')} ${order.length > 0 ? 'Reshuffle' : 'Shuffle Order'}
          </button>
          <button type="button" class="btn btn--ghost" id="go-print-btn" ${allRevealed ? '' : 'disabled'}>
            ${iconSvg('printer')} Print Order
          </button>
        </div>
      </div>

      ${participants.length === 0 ? `
        <div class="panel">
          <div class="empty-state">
            <div class="empty-state__icon">${iconSvg('users')}</div>
            <h3>Add Participants First</h3>
            <p>Once your guest list is ready, shuffle everyone into a fair gift-exchange order.</p>
            <button type="button" class="btn btn--gold" id="go-to-participants">${iconSvg('plus')} Manage Participants</button>
          </div>
        </div>
      ` : order.length === 0 ? `
        <div class="panel">
          <div class="empty-state">
            <div class="empty-state__icon">${iconSvg('list-ordered')}</div>
            <h3>Shuffle ${participants.length} Participants</h3>
            <p>Create a randomized sequence using the CSPRNG Fisher-Yates algorithm, then reveal each spot live.</p>
            <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="go-shuffle-cta">${iconSvg('refresh')} Generate Random Order</button>
          </div>
        </div>
      ` : `
        <section class="order-spotlight">
          <div class="order-spotlight__num">
            ${currentPerson ? `Picking #${revealedCount} of ${order.length}` : `Ready to Reveal (${order.length} Turns)`}
          </div>
          <div class="order-spotlight__name">
            ${currentPerson ? escapeHtml(currentPerson.name) : '— ? —'}
          </div>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.75rem; margin-top:var(--space-5);">
            ${!allRevealed ? `
              <button type="button" class="btn btn--gold btn--xl" id="go-reveal-next">
                ${iconSvg('play')} Reveal #${revealedCount + 1}
              </button>
              <button type="button" class="btn btn--ghost btn--lg" id="go-reveal-all">
                ${iconSvg('eye')} Reveal All
              </button>
            ` : orderState.confirmed ? `
              <span class="badge badge--success" style="font-size:0.95rem; padding:0.55rem 1.2rem;">
                ${iconSvg('check')} Official Gift Order Confirmed
              </span>
            ` : `
              <button type="button" class="btn btn--gold btn--lg" id="go-confirm-btn">
                ${iconSvg('check')} Confirm Official Order
              </button>
            `}
          </div>
        </section>

        <section class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${iconSvg('list-ordered')} Complete Line-Up (${revealedCount}/${order.length} revealed)</h2>
          </div>
          <div class="order-list">
            ${order.map((p, idx) => {
              const revealed = idx < revealedCount;
              return `
                <div class="order-item${revealed ? ' is-revealed' : ''}">
                  <span class="order-item__rank">${idx + 1}</span>
                  <span class="order-item__name">${revealed ? escapeHtml(p.name) : 'Hidden Turn'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `}
    </div>
  `;

  container.querySelector('#go-to-participants')?.addEventListener('click', () => ctx.router.navigate('participants'));

  const doShuffle = async () => {
    if (order.length > 0 && orderState.confirmed) {
      const ok = await confirmDialog({
        title: 'Reshuffle Confirmed Order?',
        message: 'This creates a brand-new random gift exchange order and resets the reveal.',
        confirmLabel: 'Reshuffle',
      });
      if (!ok) return;
    }
    ctx.store.setGiftOrder(shuffle(participants));
    ctx.audio.sfx.boxOpen();
    showToast('New random gift order ready!', 'success');
    renderGiftOrderView(container, ctx);
  };

  container.querySelector('#go-shuffle-btn')?.addEventListener('click', doShuffle);
  container.querySelector('#go-shuffle-cta')?.addEventListener('click', doShuffle);

  container.querySelector('#go-reveal-next')?.addEventListener('click', () => {
    ctx.store.revealNextGiftOrder();
    const nowRevealed = ctx.store.getState().giftOrder.revealedCount;
    if (nowRevealed === order.length) {
      ctx.audio.sfx.winnerFanfare();
      ctx.celebration.burstConfetti(90);
    } else {
      ctx.audio.sfx.envelopeOpen();
    }
    renderGiftOrderView(container, ctx);
  });

  container.querySelector('#go-reveal-all')?.addEventListener('click', () => {
    ctx.store.revealAllGiftOrder();
    ctx.audio.sfx.winnerFanfare();
    ctx.celebration.burstConfetti(100);
    renderGiftOrderView(container, ctx);
  });

  container.querySelector('#go-confirm-btn')?.addEventListener('click', () => {
    ctx.store.confirmGiftOrder();
    ctx.audio.sfx.winnerFanfare();
    showToast('Official gift exchange order locked in!', 'success');
    renderGiftOrderView(container, ctx);
  });

  container.querySelector('#go-print-btn')?.addEventListener('click', () => {
    printGiftOrder(order);
  });
}
