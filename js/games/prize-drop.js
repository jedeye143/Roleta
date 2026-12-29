/**
 * GIFT FEST! — Mode 7: Prize Plinko
 * HiDPI Canvas arcade peg board. Draws the fair CSPRNG winner first,
 * then simulates a bouncy golden puck landing squarely in that winner's bucket.
 */

import { getAnimScale } from '../ui/dom.js';
import { randomInt } from '../core/crypto-random.js';

const BUCKET_COLORS = ['#9E2438', '#1D6A4E', '#C48A1E', '#224E8A', '#6E2D7A', '#186E75'];

export function mountPrizeDrop(arena, { ctx, pool, onRoundComplete }) {
  let active = true;
  let dropping = false;
  let rafId = null;

  // Up to 8 visible buckets so names/numbers stay readable on the board
  const bucketCount = Math.min(Math.max(pool.length, 3), 8);

  arena.innerHTML = `
    <div class="plinko-wrap">
      <div class="plinko-board-frame">
        <canvas class="plinko-canvas" id="plinko-canvas" width="760" height="400"></canvas>
      </div>
      <button type="button" class="btn-chunky btn-chunky--gold btn--lg" id="plinko-drop-btn">
        Drop Golden Puck
      </button>
    </div>
  `;

  const canvas = arena.querySelector('#plinko-canvas');
  const dropBtn = arena.querySelector('#plinko-drop-btn');
  const c = canvas.getContext('2d');

  const W = 760;
  const H = 400;
  const ROWS = 6;
  const TOP_Y = 64;
  const ROW_GAP = 42;
  const BUCKET_Y = 336;
  const BUCKET_H = 54;
  const MARGIN_X = 48;
  const BOARD_W = W - MARGIN_X * 2;

  // Build staggered peg positions
  const pegs = [];
  for (let r = 0; r < ROWS; r += 1) {
    const cols = r % 2 === 0 ? 9 : 8;
    const spacing = BOARD_W / 9;
    const rowOffset = r % 2 === 0 ? spacing * 0.5 : spacing;
    for (let col = 0; col < cols; col += 1) {
      pegs.push({
        x: MARGIN_X + rowOffset + col * spacing,
        y: TOP_Y + r * ROW_GAP,
        r: 5.5,
        hit: 0,
      });
    }
  }

  let puck = { x: W / 2, y: 26, r: 12, visible: true };
  let activeBucket = -1;

  const drawBoard = () => {
    c.clearRect(0, 0, W, H);

    // Subtle vertical divider guides
    const bucketW = BOARD_W / bucketCount;
    for (let i = 0; i <= bucketCount; i += 1) {
      const gx = MARGIN_X + i * bucketW;
      c.strokeStyle = 'rgba(232, 200, 121, 0.14)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(gx, BUCKET_Y - 12);
      c.lineTo(gx, H - 8);
      c.stroke();
    }

    // Pegs
    for (const p of pegs) {
      c.beginPath();
      c.arc(p.x, p.y, p.hit > 0 ? p.r + 2.5 : p.r, 0, Math.PI * 2);
      c.fillStyle = p.hit > 0 ? '#F4DC9A' : '#FFF8EC';
      c.fill();
      if (p.hit > 0) p.hit -= 0.08;
    }

    // Bottom Winner Buckets
    for (let i = 0; i < bucketCount; i += 1) {
      const bx = MARGIN_X + i * bucketW + 4;
      const bw = bucketW - 8;
      const isHit = i === activeBucket;

      c.fillStyle = BUCKET_COLORS[i % BUCKET_COLORS.length];
      c.beginPath();
      c.roundRect(bx, BUCKET_Y, bw, BUCKET_H, 8);
      c.fill();

      c.lineWidth = isHit ? 3.5 : 2;
      c.strokeStyle = isHit ? '#FFF8EC' : '#E8C879';
      c.stroke();

      c.fillStyle = '#FFF8EC';
      c.font = '800 15px "Segoe UI", system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`#${i + 1}`, bx + bw / 2, BUCKET_Y + BUCKET_H / 2);
    }

    // Golden Puck
    if (puck.visible) {
      c.beginPath();
      c.arc(puck.x, puck.y, puck.r, 0, Math.PI * 2);
      c.fillStyle = '#F4DC9A';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#9E2438';
      c.stroke();

      c.beginPath();
      c.arc(puck.x, puck.y, 4.5, 0, Math.PI * 2);
      c.fillStyle = '#9E2438';
      c.fill();
    }
  };

  drawBoard();

  const drop = () => {
    if (!active || dropping || ctx.selectionEngine.isLocked()) return;
    const draw = ctx.selectionEngine.draw('prize-drop');
    if (!draw.ok) return;

    dropping = true;
    dropBtn.disabled = true;
    activeBucket = -1;
    ctx.audio.unlock();

    const targetBucket = draw.poolIndex % bucketCount;
    const bucketW = BOARD_W / bucketCount;
    const targetX = MARGIN_X + (targetBucket + 0.5) * bucketW;
    const startX = W / 2 + (randomInt(21) - 10);

    // Build smooth waypoint path bouncing down through rows toward targetX
    const waypoints = [{ x: startX, y: 24 }];
    let curX = startX;
    for (let r = 0; r < ROWS; r += 1) {
      const progress = (r + 1) / (ROWS + 1);
      const idealX = curX + (targetX - curX) * (0.35 + progress * 0.45);
      const jitter = (randomInt(44) - 22) * (1 - progress * 0.65);
      curX = Math.max(MARGIN_X + 20, Math.min(W - MARGIN_X - 20, idealX + jitter));
      waypoints.push({ x: curX, y: TOP_Y + r * ROW_GAP - 10 });
    }
    waypoints.push({ x: targetX, y: BUCKET_Y + 20 });

    const scale = getAnimScale(ctx.store);
    const duration = Math.max(420, Math.round(2500 * scale));
    const startTime = performance.now();
    let lastSegment = -1;

    const frame = (now) => {
      if (!active) {
        ctx.selectionEngine.cancelPending();
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      const totalSegs = waypoints.length - 1;
      const scaled = t * totalSegs;
      const seg = Math.min(totalSegs - 1, Math.floor(scaled));
      const localT = scaled - seg;

      const p0 = waypoints[seg];
      const p1 = waypoints[seg + 1];

      // Parabolic bounce arc between pegs
      const arc = Math.sin(localT * Math.PI) * 10;
      puck.x = p0.x + (p1.x - p0.x) * localT;
      puck.y = p0.y + (p1.y - p0.y) * (localT * localT) - arc;

      if (seg !== lastSegment && seg > 0) {
        lastSegment = seg;
        ctx.audio.sfx.plinkoPeg(seg / totalSegs);
        // Light up nearest peg
        let bestPeg = null;
        let bestDist = Infinity;
        for (const peg of pegs) {
          const d = Math.hypot(peg.x - puck.x, peg.y - puck.y);
          if (d < bestDist) {
            bestDist = d;
            bestPeg = peg;
          }
        }
        if (bestPeg) bestPeg.hit = 1;
      }

      drawBoard();

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        activeBucket = targetBucket;
        drawBoard();
        setTimeout(() => {
          if (!active) return;
          dropping = false;
          ctx.revealOverlay.show(draw, {
            fireworks: false,
            onDone: onRoundComplete,
          });
        }, Math.max(120, Math.round(380 * scale)));
      }
    };

    rafId = requestAnimationFrame(frame);
  };

  dropBtn.addEventListener('click', drop);

  return {
    primaryAction: drop,
    cleanup: () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (dropping) ctx.selectionEngine.cancelPending();
    },
  };
}
