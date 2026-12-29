/**
 * GIFT FEST! — Mode 12: Festive Dash (6-Lane Party Race)
 * Lines up up to 6 contenders (always including the CSPRNG winner) and races to the checkered flag!
 */

import { getAnimScale, escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { shuffle } from '../core/crypto-random.js';

const LANE_COLORS = ['#9E2438', '#1D6A4E', '#C48A1E', '#224E8A', '#6E2D7A', '#186E75'];

export function mountHorseRace(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let racing = false;
  let rafId = null;

  const laneCount = Math.min(pool.length, 6);
  // Display initial preview lineup from pool
  let lineup = pool.slice(0, laneCount);

  const renderTrack = (runners) => `
    <div class="race-wrap">
      <div class="race-track">
        <div class="race-header">
          <span>Festive Dash Track</span>
          <span id="race-status">Ready at Starting Gate</span>
        </div>
        <div class="race-lanes" id="race-lanes">
          <div class="race-finish-line" aria-hidden="true"></div>
          ${runners.map((p, idx) => `
            <div class="race-lane">
              <span class="race-lane__num">${idx + 1}</span>
              <div class="race-runner" id="race-runner-${idx}" style="background-color:${LANE_COLORS[idx % LANE_COLORS.length]};">
                <span class="race-runner__dot"></span>
                <span>${escapeHtml(ctx.selectionEngine.formatName(p.name))}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="race-start-btn">
        ${iconSvg('flag')} Start Race!
      </button>
    </div>
  `;

  arena.innerHTML = renderTrack(lineup);

  const startBtn = arena.querySelector('#race-start-btn');

  const startRace = () => {
    if (!active || racing || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('horse-race');
    if (!draw.ok) return;

    racing = true;
    ctx.audio.unlock();

    // Build 6-lane lineup that definitely includes the CSPRNG winner
    const others = shuffle(draw.poolSnapshot.filter((p) => p.id !== draw.participant.id)).slice(0, laneCount - 1);
    lineup = shuffle([draw.participant, ...others]);
    const winnerLane = lineup.findIndex((p) => p.id === draw.participant.id);

    // Re-render track with final race lineup
    arena.innerHTML = renderTrack(lineup);
    const btn = arena.querySelector('#race-start-btn');
    if (btn) btn.disabled = true;
    const statusEl = arena.querySelector('#race-status');
    if (statusEl) statusEl.textContent = 'And They Are Off!';

    const lanesEl = arena.querySelector('#race-lanes');
    const runnerEls = lineup.map((_, i) => arena.querySelector(`#race-runner-${i}`));
    runnerEls.forEach((el) => el?.classList.add('is-sprinting'));

    const trackWidth = lanesEl ? lanesEl.clientWidth : 700;
    const startX = 48;
    const finishX = Math.max(200, trackWidth - 190);
    const dist = finishX - startX;

    // Each runner gets random mid-race surges, but winner finishes first at 1.0
    const runnerProfiles = lineup.map((_, i) => ({
      endRatio: i === winnerLane ? 1 : 0.72 + Math.random() * 0.22,
      wobbleFreq: 3 + Math.random() * 3,
      wobbleAmp: 0.04 + Math.random() * 0.04,
      phase: Math.random() * Math.PI * 2,
    }));

    const scale = getAnimScale(ctx.store);
    const duration = Math.max(450, Math.round(3600 * scale));
    const startTime = performance.now();
    let lastGallop = 0;

    const frame = (now) => {
      if (!active) {
        ctx.selectionEngine.cancelPending();
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      if (now - lastGallop > 180) {
        lastGallop = now;
        ctx.audio.sfx.raceGallop();
      }

      runnerEls.forEach((el, i) => {
        if (!el) return;
        const prof = runnerProfiles[i];
        const surge = Math.sin(t * Math.PI * prof.wobbleFreq + prof.phase) * prof.wobbleAmp * (1 - t);
        const progress = Math.max(0, Math.min(1, t * prof.endRatio + surge));
        el.style.left = `${startX + progress * dist}px`;
      });

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        runnerEls.forEach((el, i) => {
          el?.classList.remove('is-sprinting');
          if (i === winnerLane) el?.classList.add('is-winner');
        });
        if (statusEl) statusEl.textContent = `Winner: ${draw.displayName}!`;
        setTimeout(() => {
          if (!active) return;
          racing = false;
          ctx.revealOverlay.show(draw, {
            fireworks: false,
            onDone: onRoundComplete,
          });
        }, Math.max(120, Math.round(450 * scale)));
      }
    };

    rafId = requestAnimationFrame(frame);
  };

  startBtn?.addEventListener('click', startRace);

  return {
    primaryAction: startRace,
    cleanup: () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (racing) ctx.selectionEngine.cancelPending();
    },
  };
}
