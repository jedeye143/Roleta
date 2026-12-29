/**
 * GIFT FEST! — Mode 4: Gift Grabber (Interactive Arcade Claw Machine)
 * - Exact gift count: 5 guests left = 5 gifts, 2 left = 2 gifts, 1 left = 1 gift.
 * - Randomly shuffled guests with every visible gift showing a participant name.
 * - When a front-row gift is grabbed, a back-row gift hops forward into the front row!
 */

import { getAnimScale, escapeHtml, wait } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { shuffle } from '../core/crypto-random.js';

const PRIZE_STYLES = [
  { main: '#9E2438', lid: '#BA2F46', ribbon: '#F4DC9A' },
  { main: '#1D6A4E', lid: '#268260', ribbon: '#F4DC9A' },
  { main: '#C48A1E', lid: '#DB9D27', ribbon: '#8F1F32' },
  { main: '#224E8A', lid: '#2C61A8', ribbon: '#DCEBF7' },
  { main: '#6E2D7A', lid: '#853894', ribbon: '#F4DC9A' },
  { main: '#186E75', lid: '#1F8790', ribbon: '#FFF8EC' },
  { main: '#C4454D', lid: '#DB565E', ribbon: '#FFF8EC' },
  { main: '#2E7D5B', lid: '#3A966E', ribbon: '#F4DC9A' },
];

function giftMarkup(person, style, wMult = 1, hMult = 1, tiltDeg = 0, extraClass = '') {
  return `
    <div class="claw-prize ${extraClass}" data-pid="${escapeHtml(person.id)}" style="--p-main:${style.main}; --p-lid:${style.lid}; --p-ribbon:${style.ribbon}; --w-mult:${wMult}; --h-mult:${hMult}; --p-tilt:${tiltDeg}deg;">
      <span class="claw-prize__bow"></span>
      <span class="claw-prize__lid"></span>
      <span class="claw-prize__box">
        <span class="claw-prize__tag"></span>
      </span>
    </div>
  `;
}

export function mountGiftGrabber(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let running = false;

  const shuffled = shuffle(pool);

  // Exact count when <= 8 (all in front row); when > 8, put 8 in front and up to 8 in back
  const frontPeople = shuffled.slice(0, Math.min(shuffled.length, 8));
  const backPeople = shuffled.length > 8 ? shuffled.slice(8, Math.min(shuffled.length, 16)) : [];

  const renderRows = (frontList, backList, promotedId = null) => {
    const wMults = [0.94, 1.08, 1.16, 0.98];
    const hMults = [0.92, 1.04, 1.14, 0.96];
    const tilts = [-2.5, 1.8, -1.5, 2.4, -2, 1.5, -2.2, 2];
    const frontHtml = frontList
      .map((p, i) => {
        const s = PRIZE_STYLES[i % PRIZE_STYLES.length];
        const cls = p.id === promotedId ? 'is-promoting' : '';
        return giftMarkup(p, s, wMults[i % 4], hMults[i % 4], tilts[i % 8], cls);
      })
      .join('');

    const backHtml = backList
      .map((p, i) => {
        const s = PRIZE_STYLES[(i + 3) % PRIZE_STYLES.length];
        return giftMarkup(p, s, wMults[(i + 1) % 4], hMults[(i + 1) % 4], -tilts[i % 8]);
      })
      .join('');

    return { frontHtml, backHtml };
  };

  const initialRows = renderRows(frontPeople, backPeople);

  arena.innerHTML = `
    <div class="grabber-wrap">
      <div class="claw-cabinet">
        <div class="claw-marquee">
          <div class="claw-marquee__left">
            <span class="claw-bulbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span class="claw-marquee__title">Gift Grabber</span>
            <span class="claw-bulbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          </div>
          <span class="claw-status-led" id="claw-led">${pool.length} LEFT</span>
        </div>

        <div class="claw-machine" id="claw-machine">
          <div class="claw-backwall" aria-hidden="true">
            <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
          </div>
          <div class="claw-glass-strip" aria-hidden="true"></div>
          <div class="claw-rail"></div>

          <div class="claw-carriage" id="claw-carriage" style="left: 52%;">
            <div class="claw-head"></div>
            <div class="claw-pendulum">
              <div class="claw-cable" id="claw-cable"></div>
              <div class="claw-pincers" id="claw-pincers">
                <svg class="claw-svg" viewBox="0 0 100 72" aria-hidden="true">
                  <!-- Rear center prong -->
                  <path d="M50 18 L50 50 L46 58" stroke="#9A948A" stroke-width="4" stroke-linecap="round" fill="none"/>
                  <!-- Left articulated jaw -->
                  <g class="claw-jaw claw-jaw--left">
                    <path d="M41 16 L18 36 L26 60 L35 64" stroke="#E8E2D5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <circle cx="18" cy="36" r="3.5" fill="#E8C879"/>
                  </g>
                  <!-- Right articulated jaw -->
                  <g class="claw-jaw claw-jaw--right">
                    <path d="M59 16 L82 36 L74 60 L65 64" stroke="#E8E2D5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <circle cx="82" cy="36" r="3.5" fill="#E8C879"/>
                  </g>
                  <!-- Central mechanical hub & pivot bolts -->
                  <rect x="35" y="4" width="30" height="18" rx="5" fill="#E8C879" stroke="#4A3610" stroke-width="2.5"/>
                  <circle cx="41" cy="16" r="3.5" fill="#142620" stroke="#FFF8EC" stroke-width="1.5"/>
                  <circle cx="59" cy="16" r="3.5" fill="#142620" stroke="#FFF8EC" stroke-width="1.5"/>
                </svg>
                <div class="claw-carried-wrap" id="claw-carried"></div>
              </div>
            </div>
          </div>

          <div class="claw-chute" id="claw-chute">${iconSvg('arrow-down')}<span>Prize Drop</span></div>

          <div class="claw-pit-back" id="claw-pit-back" aria-hidden="true">${initialRows.backHtml}</div>
          <div class="claw-pit" id="claw-pit">${initialRows.frontHtml}</div>
          <div class="claw-floor"></div>
        </div>

        <div class="claw-deck">
          <div class="claw-joystick" aria-hidden="true">
            <span class="claw-stick-wrap" id="claw-stick"><span class="claw-stick-knob"></span></span>
            <span class="claw-deck-note">Press Drop to Grab a Gift</span>
          </div>
          <div class="claw-deck-right">
            <span class="claw-coin-slot" aria-hidden="true">FREE PLAY</span>
            <button type="button" class="claw-arcade-btn" id="grabber-btn">
              Drop Claw
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const machine = arena.querySelector('#claw-machine');
  const ledEl = arena.querySelector('#claw-led');
  const carriage = arena.querySelector('#claw-carriage');
  const cable = arena.querySelector('#claw-cable');
  const pincers = arena.querySelector('#claw-pincers');
  const carriedWrap = arena.querySelector('#claw-carried');
  const chute = arena.querySelector('#claw-chute');
  const stick = arena.querySelector('#claw-stick');
  const pitEl = arena.querySelector('#claw-pit');
  const backPitEl = arena.querySelector('#claw-pit-back');
  const grabBtn = arena.querySelector('#grabber-btn');

  const setStick = (dir) => {
    stick?.classList.remove('tilt-left', 'tilt-right', 'tilt-down');
    if (dir) stick?.classList.add(`tilt-${dir}`);
  };

  const grab = async () => {
    if (!active || running || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('gift-grabber');
    if (!draw.ok) return;

    running = true;
    grabBtn.disabled = true;
    ctx.audio.unlock();
    const scale = getAnimScale(ctx.store);

    // Ensure the CSPRNG-drawn winner is in the front row so the claw grabs their exact named box
    let frontIdx = frontPeople.findIndex((p) => p.id === draw.participant.id);
    if (frontIdx === -1) {
      const backIdx = backPeople.findIndex((p) => p.id === draw.participant.id);
      const swapSlot = draw.poolIndex % frontPeople.length;
      if (backIdx !== -1) {
        [frontPeople[swapSlot], backPeople[backIdx]] = [backPeople[backIdx], frontPeople[swapSlot]];
      } else {
        frontPeople[swapSlot] = draw.participant;
      }
      const refreshed = renderRows(frontPeople, backPeople, draw.participant.id);
      pitEl.innerHTML = refreshed.frontHtml;
      backPitEl.innerHTML = refreshed.backHtml;
      frontIdx = swapSlot;
      await wait(Math.max(80, Math.round(320 * scale)));
      if (!active) { ctx.selectionEngine.cancelPending(); return; }
    }

    const prizes = Array.from(pitEl.querySelectorAll('.claw-prize'));
    const targetPrize = prizes[frontIdx];
    const targetStyle = PRIZE_STYLES[frontIdx % PRIZE_STYLES.length];

    const machineRect = machine.getBoundingClientRect();
    const prizeRect = targetPrize.getBoundingClientRect();
    const cableRect = cable.getBoundingClientRect();

    const targetPct = ((prizeRect.left + prizeRect.width / 2 - machineRect.left) / machineRect.width) * 100;
    const currentPct = parseFloat(carriage.style.left) || 52;
    // Scale claw smoothly to match the box size & adjust grip angle so jaws hug the box
    const clawScale = Math.max(1, Math.min(1.48, prizeRect.width / 82));
    pincers.style.transform = `scale(${clawScale.toFixed(2)})`;
    pincers.style.setProperty('--claw-open-deg', '26deg');
    pincers.style.setProperty('--claw-grip-deg', prizeRect.width > 125 ? '2deg' : '-6deg');
    const dropHeight = Math.max(84, Math.round(prizeRect.top - cableRect.top - 12));

    // Step 1: Glide over target gift with pendulum sway
    if (ledEl) ledEl.textContent = 'AIMING...';
    const movingRight = targetPct >= currentPct;
    carriage.classList.add(movingRight ? 'is-moving-right' : 'is-moving-left');
    setStick(movingRight ? 'right' : 'left');
    ctx.audio.sfx.clawMove();
    pincers.classList.add('is-open');
    carriage.style.left = `${targetPct}%`;
    await wait(Math.max(150, Math.round(880 * scale)));
    carriage.classList.remove('is-moving-right', 'is-moving-left');
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    // Step 2: Lower claw smoothly onto the gift
    if (ledEl) ledEl.textContent = 'DROPPING';
    setStick('down');
    targetPrize.classList.add('is-targeted');
    ctx.audio.sfx.clawDrop();
    cable.style.height = `${dropHeight}px`;
    await wait(Math.max(150, Math.round(700 * scale)));
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    // Step 3: Close pincers firmly around gift & snap-grab
    if (ledEl) ledEl.textContent = 'GRABBED!';
    setStick(null);
    pincers.classList.remove('is-open');
    pincers.classList.add('is-closed');
    ctx.audio.sfx.clawGrab();
    targetPrize.classList.remove('is-targeted');
    targetPrize.classList.add('is-grabbed');

    carriedWrap.innerHTML = giftMarkup(draw.participant, targetStyle, 1, 1, 0);
    const carriedBox = carriedWrap.querySelector('.claw-prize');
    if (carriedBox) {
      // Compensate for pincers' CSS scale so carried gift matches the exact box size
      carriedBox.style.width = `${Math.round(prizeRect.width / clawScale)}px`;
      carriedBox.style.height = `${Math.round(prizeRect.height / clawScale)}px`;
    }
    carriedWrap.classList.remove('is-dropping');
    carriedWrap.classList.add('is-visible', 'is-grab-pop');
    await wait(Math.max(110, Math.round(360 * scale)));
    carriedWrap.classList.remove('is-grab-pop');
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    // Step 4: Lift prize AND promote a back-row gift forward into the vacated front slot!
    if (ledEl) ledEl.textContent = 'LIFTING';
    cable.style.height = '44px';
    if (backPeople.length > 0) {
      const nextFromBack = backPeople.shift();
      frontPeople[frontIdx] = nextFromBack;
      const updated = renderRows(frontPeople, backPeople, nextFromBack.id);
      pitEl.innerHTML = updated.frontHtml;
      backPitEl.innerHTML = updated.backHtml;
    }
    await wait(Math.max(150, Math.round(700 * scale)));
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    // Step 5: Carry over to Prize Drop chute
    if (ledEl) ledEl.textContent = 'DELIVERING';
    carriage.classList.add('is-moving-left');
    setStick('left');
    ctx.audio.sfx.clawMove();
    const chuteRect = chute.getBoundingClientRect();
    const chuteCenterPct = ((chuteRect.left + chuteRect.width / 2 - machineRect.left) / machineRect.width) * 100;
    carriage.style.left = `${chuteCenterPct}%`;
    await wait(Math.max(150, Math.round(880 * scale)));
    carriage.classList.remove('is-moving-left');
    setStick(null);
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    // Step 6: Open pincers & drop gift with gravity straight into the Prize Drop chute
    if (ledEl) ledEl.textContent = 'PRIZE WON!';
    pincers.classList.remove('is-closed');
    pincers.classList.add('is-open');
    carriedWrap.classList.add('is-dropping');
    ctx.audio.sfx.boxOpen();
    await wait(Math.max(120, Math.round(320 * scale)));
    chute.classList.add('is-receiving');
    await wait(Math.max(100, Math.round(280 * scale)));
    carriedWrap.classList.remove('is-visible', 'is-dropping');
    chute.classList.remove('is-receiving');
    pincers.style.transform = '';
    pincers.style.removeProperty('--claw-open-deg');
    pincers.style.removeProperty('--claw-grip-deg');
    if (!active) { ctx.selectionEngine.cancelPending(); return; }

    running = false;
    ctx.revealOverlay.show(draw, {
      fireworks: false,
      onDone: onRoundComplete,
    });
  };

  grabBtn.addEventListener('click', grab);

  return {
    primaryAction: grab,
    cleanup: () => {
      active = false;
      if (running) ctx.selectionEngine.cancelPending();
    },
  };
}
