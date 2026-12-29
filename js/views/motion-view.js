/**
 * GIFT FEST! — 2026 Year End Thanksgiving Motion Graphic Presentation Screen
 * Blended Heavenly Blue & Gold Christian Church presentation:
 * Soft blurred sunbeams, grounded 3D Cross, shaded White Lily, detailed Open Bible,
 * Curved Ribbon Banner with glowing Shooting Star, Bokeh + Sparkles, and Rotating Bible Verses.
 */

import { escapeHtml } from '../ui/dom.js';
import { iconSvg } from '../ui/icons.js';
import { showToast } from '../ui/toast.js';

const VERSES = [
  {
    text: '“Give thanks to the LORD, for He is good; His love endures forever.”',
    ref: '— Psalm 107:1 —',
  },
  {
    text: '“Every good and perfect gift is from above, coming down from the Father of the heavenly lights.”',
    ref: '— James 1:17 —',
  },
  {
    text: '“Give thanks in all circumstances; for this is God’s will for you in Christ Jesus.”',
    ref: '— 1 Thessalonians 5:18 —',
  },
  {
    text: '“Enter His gates with thanksgiving and His courts with praise; give thanks to Him and praise His name.”',
    ref: '— Psalm 100:4 —',
  },
];

export function renderMotionView(container, ctx) {
  let active = true;
  let rafId = null;
  let verseIdx = 0;

  container.innerHTML = `
    <div class="motion-stage view-enter">
      <!-- Warm Sunlight & Soft Blurred Diagonal Rays -->
      <div class="motion-sunlight" aria-hidden="true"></div>
      <svg class="motion-beams" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="softBeam" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="26"/>
          </filter>
          <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFDF2" stop-opacity="0.72"/>
            <stop offset="65%" stop-color="#FFF9DC" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#FFFDF2" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <g filter="url(#softBeam)">
          <polygon points="-80,0 130,0 640,800 300,800" fill="url(#beamGrad)"/>
          <polygon points="170,0 320,0 920,800 660,800" fill="url(#beamGrad)"/>
          <polygon points="0,70 0,260 440,800 160,800" fill="url(#beamGrad)"/>
        </g>
      </svg>

      <!-- 60fps Bokeh Orbs & Star Glints -->
      <canvas class="motion-canvas" id="motion-canvas" aria-hidden="true"></canvas>

      <!-- Left Scene: Grounded Cross, Soft Mist, Shaded White Lily & Detailed Open Bible -->
      <div class="motion-left-scene" aria-hidden="true">
        <svg class="motion-left-svg" viewBox="-16 0 476 620" preserveAspectRatio="xMinYMax meet" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="mistBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="18"/>
            </filter>
            <linearGradient id="crossFace" x1="0" y1="0" x2="1" y2="0.15">
              <stop offset="0%" stop-color="#192947"/>
              <stop offset="68%" stop-color="#2D4673"/>
              <stop offset="94%" stop-color="#A89878"/>
              <stop offset="100%" stop-color="#FFF0C2"/>
            </linearGradient>
            <linearGradient id="crossBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4A6494"/>
              <stop offset="30%" stop-color="#263B63"/>
              <stop offset="100%" stop-color="#162542"/>
            </linearGradient>
            <linearGradient id="biblePageL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#DCE4F2"/>
              <stop offset="72%" stop-color="#FFFDF8"/>
              <stop offset="100%" stop-color="#C8D4E8"/>
            </linearGradient>
            <linearGradient id="biblePageR" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#C8D4E8"/>
              <stop offset="28%" stop-color="#FFFDF8"/>
              <stop offset="100%" stop-color="#DCE4F2"/>
            </linearGradient>
            <linearGradient id="lilyPetal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="75%" stop-color="#F2F6FC"/>
              <stop offset="100%" stop-color="#D4E0F2"/>
            </linearGradient>
          </defs>

          <!-- Warm Atmospheric Glow Behind Cross -->
          <circle cx="176" cy="240" r="140" fill="#FFF4CC" fill-opacity="0.45" filter="url(#mistBlur)"/>

          <!-- Soft Blue Leaves Behind Lily -->
          <path d="M126 485 C88 424 62 380 82 325 C112 368 134 422 140 485 Z" fill="#2A5496"/>
          <path d="M144 480 C134 405 144 345 174 306 C185 362 172 420 156 480 Z" fill="#1B3D78"/>
          <path d="M164 490 C190 434 222 396 254 382 C234 428 204 464 174 492 Z" fill="#2A5496"/>

          <!-- Tall Detailed 3D Cross (grounded behind the Open Bible) -->
          <rect x="136" y="76" width="38" height="450" rx="2" fill="url(#crossFace)"/>
          <rect x="40" y="156" width="230" height="34" rx="2" fill="url(#crossBar)"/>
          <!-- Sunlit golden rim along cross edge -->
          <rect x="171" y="76" width="4" height="450" fill="#FFEAB3" fill-opacity="0.88"/>
          <rect x="40" y="156" width="230" height="3" fill="#FFEAB3" fill-opacity="0.6"/>

          <!-- Soft Ground Mist Blending Cross Base into Bible -->
          <ellipse cx="165" cy="495" rx="145" ry="34" fill="#DCE9FA" fill-opacity="0.68" filter="url(#mistBlur)"/>

          <!-- Shaded Multi-Petal White Lily -->
          <g transform="translate(86, 396)">
            <path d="M44 68 C10 48 -4 20 14 2 C30 20 42 42 48 66 Z" fill="url(#lilyPetal)" stroke="#CFDCEF" stroke-width="1.2"/>
            <path d="M50 66 C64 34 88 12 108 20 C94 44 74 58 52 68 Z" fill="url(#lilyPetal)" stroke="#CFDCEF" stroke-width="1.2"/>
            <path d="M48 68 C40 30 46 0 64 -6 C70 20 62 46 50 68 Z" fill="url(#lilyPetal)" stroke="#CFDCEF" stroke-width="1.2"/>
            <path d="M46 68 C24 80 4 72 0 54 C18 54 34 58 48 68 Z" fill="#EBF2FC" stroke="#CFDCEF" stroke-width="1"/>
            <path d="M50 68 C72 80 94 74 100 56 C82 56 66 60 50 68 Z" fill="#EBF2FC" stroke="#CFDCEF" stroke-width="1"/>
            <!-- Warm Golden Center Glow & Stamens -->
            <circle cx="49" cy="60" r="10" fill="#FFF2B8" fill-opacity="0.7"/>
            <line x1="48" y1="62" x2="36" y2="28" stroke="#E5BA4E" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="36" cy="27" r="3.4" fill="#D99426"/>
            <line x1="49" y1="62" x2="58" y2="24" stroke="#E5BA4E" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="58" cy="23" r="3.4" fill="#D99426"/>
            <line x1="50" y1="62" x2="72" y2="36" stroke="#E5BA4E" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="72" cy="35" r="3.4" fill="#D99426"/>
          </g>

          <!-- Rich Detailed Open Bible in Bottom-Left Foreground -->
          <g transform="translate(-14, 476)">
            <!-- Draped Table Cloth -->
            <path d="M0 104 L340 112 L368 150 L0 150 Z" fill="#122B5E"/>
            <path d="M0 114 Q165 110 344 124 L340 112 L0 104 Z" fill="#1D448A" fill-opacity="0.6"/>
            <!-- Leather Hardcover -->
            <path d="M10 82 L166 108 L326 84 L334 98 L166 124 L4 96 Z" fill="#091836"/>
            <!-- Thick Layered Page Blocks (Gilded edges) -->
            <path d="M14 76 L166 102 L166 112 L10 88 Z" fill="#D8CEBA"/>
            <path d="M322 76 L166 102 L166 112 L326 88 Z" fill="#D8CEBA"/>
            <!-- Curved Open Pages -->
            <path d="M14 72 C64 46 122 50 166 80 L166 104 C120 82 64 78 16 86 Z" fill="url(#biblePageL)" stroke="#B5C3DC" stroke-width="1.4"/>
            <path d="M322 72 C272 46 214 50 166 80 L166 104 C214 82 272 78 320 86 Z" fill="url(#biblePageR)" stroke="#B5C3DC" stroke-width="1.4"/>
            <!-- Crisp Subtle Text Columns -->
            <path d="M40 66 C76 56 116 60 148 76" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <path d="M38 74 C76 64 116 68 148 84" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <path d="M36 82 C74 72 114 76 146 92" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <path d="M292 66 C256 56 216 60 184 76" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <path d="M294 74 C256 64 216 68 184 84" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <path d="M296 82 C258 72 218 76 186 92" stroke="#BCC9E0" stroke-width="2" stroke-linecap="round"/>
            <!-- Gold Ribbon Bookmark -->
            <path d="M166 104 L172 134 L165 128 L158 136 Z" fill="#E8C368"/>
          </g>
        </svg>
      </div>

      <!-- Bottom-Right Botanical Leaves -->
      <svg class="motion-right-leaves" viewBox="0 0 280 300" fill="none" aria-hidden="true">
        <path d="M238 295 C204 228 172 152 148 58" stroke="#143773" stroke-width="5.5" stroke-linecap="round"/>
        <ellipse cx="154" cy="68" rx="15" ry="34" transform="rotate(-24 154 68)" fill="#1D4A94"/>
        <ellipse cx="128" cy="122" rx="16" ry="36" transform="rotate(-52 128 122)" fill="#295BAE"/>
        <ellipse cx="196" cy="112" rx="15" ry="34" transform="rotate(24 196 112)" fill="#163B7A"/>
        <ellipse cx="148" cy="186" rx="18" ry="40" transform="rotate(-58 148 186)" fill="#1D4A94"/>
        <ellipse cx="218" cy="172" rx="16" ry="36" transform="rotate(20 218 172)" fill="#295BAE"/>
        <ellipse cx="176" cy="246" rx="18" ry="38" transform="rotate(-55 176 246)" fill="#163B7A"/>
        <ellipse cx="238" cy="238" rx="16" ry="34" transform="rotate(15 238 238)" fill="#1D4A94"/>
      </svg>

      <!-- Main Typography + Curved Ribbon + Glowing Star + Rotating Bible Verse -->
      <div class="motion-hero">
        <div class="motion-year-row">
          <svg class="motion-burst" viewBox="0 0 60 60" fill="none" aria-hidden="true">
            <path d="M46 18 L24 10" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
            <path d="M44 30 L16 30" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
            <path d="M46 42 L24 50" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
          </svg>
          <div class="motion-year" aria-label="2026"><span>202</span><span class="motion-year-flip">6</span></div>
          <svg class="motion-burst motion-burst--right" viewBox="0 0 60 60" fill="none" aria-hidden="true">
            <path d="M14 18 L36 10" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
            <path d="M16 30 L44 30" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
            <path d="M14 42 L36 50" stroke="#E8B93D" stroke-width="5" stroke-linecap="round"/>
          </svg>
        </div>

        <div class="motion-yearend">Year End</div>

        <div class="motion-ribbon-wrap">
          <svg class="motion-ribbon-svg" viewBox="0 0 720 162" aria-hidden="true">
            <defs>
              <filter id="starGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="7" result="blur"/>
                <feMerge>
                  <feMergeNode in="blur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#0C2352"/>
                <stop offset="50%" stop-color="#1D4E9E"/>
                <stop offset="100%" stop-color="#0C2352"/>
              </linearGradient>
              <linearGradient id="goldTrail" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#FFE79E" stop-opacity="0"/>
                <stop offset="40%" stop-color="#FFE082" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1"/>
              </linearGradient>
            </defs>

            <!-- Ribbon Fold Tails -->
            <path d="M14 38 L82 46 L74 122 L8 114 L34 76 Z" fill="#081738"/>
            <path d="M706 38 L638 46 L646 122 L712 114 L686 76 Z" fill="#081738"/>

            <!-- Main Curved Ribbon Banner -->
            <path d="M48 38 Q360 2 672 38 L654 132 Q360 96 66 132 Z" fill="url(#ribbonGrad)" stroke="#8BB4F2" stroke-opacity="0.5" stroke-width="2"/>

            <!-- Curved Text Path -->
            <path id="thanksPath" d="M68 106 Q360 66 652 106" fill="none"/>
            <text class="motion-ribbon-title" font-size="86">
              <textPath href="#thanksPath" startOffset="50%" text-anchor="middle">Thanksgiving</textPath>
            </text>

            <!-- Glowing Golden Shooting Star Trail Sweeping Across Ribbon -->
            <path d="M125 126 Q385 92 655 70" stroke="url(#goldTrail)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#starGlow)"/>
            <g class="motion-star-twinkle" filter="url(#starGlow)">
              <circle cx="655" cy="70" r="15" fill="#FFE79E" fill-opacity="0.45"/>
              <path d="M655 34 L662 63 L691 70 L662 77 L655 106 L648 77 L619 70 L648 63 Z" fill="#FFFFFF"/>
              <circle cx="655" cy="70" r="7" fill="#FFF7D6"/>
            </g>
          </svg>
        </div>

        <!-- Rotating Bible Verse -->
        <div class="motion-verse-wrap" id="motion-verse-wrap">
          <p class="motion-verse-text" id="motion-verse-text">${escapeHtml(VERSES[0].text)}</p>
          <span class="motion-verse-ref" id="motion-verse-ref">${escapeHtml(VERSES[0].ref)}</span>
        </div>
      </div>

      <!-- Host Controls (Hidden on TV Window) -->
      <div class="motion-controls">
        <button type="button" class="btn btn--sm btn--ghost" id="motion-back-btn">
          ${iconSvg('arrow-left')} Prep / Home
        </button>
        <button type="button" class="btn btn--sm btn--ghost" id="motion-guests-btn">
          ${iconSvg('users')} Prep Guests
        </button>
        <button type="button" class="btn btn--sm btn--ghost" id="motion-fs-btn">
          ${iconSvg('maximize')} Fullscreen
        </button>
        <button type="button" class="btn btn--sm btn--gold" id="motion-tv-btn">
          ${iconSvg('tv')} Display on TV Only
        </button>
      </div>
    </div>
  `;

  // 60fps Warm Golden Bokeh Orbs & Star Glints Canvas
  const canvas = container.querySelector('#motion-canvas');
  const c = canvas.getContext('2d');
  let W = 0;
  let H = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const motes = Array.from({ length: 72 }, () => {
    const isBokeh = Math.random() > 0.72;
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.16,
      r: isBokeh ? 7 + Math.random() * 14 : 1.5 + Math.random() * 3.5,
      alpha: isBokeh ? 0.08 + Math.random() * 0.14 : 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      isGold: Math.random() > 0.3,
      isBokeh,
    };
  });

  const loop = () => {
    if (!active) return;
    rafId = requestAnimationFrame(loop);
    c.clearRect(0, 0, W, H);

    for (const m of motes) {
      m.phase += 0.016;
      m.y += m.vy;
      m.x += m.vx + Math.sin(m.phase) * 0.14;
      if (m.y < -24) {
        m.y = H + 24;
        m.x = Math.random() * W;
      }
      if (m.x < -24) m.x = W + 24;
      if (m.x > W + 24) m.x = -24;

      const twinkle = 0.55 + 0.45 * Math.sin(m.phase * 1.7);
      c.globalAlpha = m.alpha * twinkle;
      c.fillStyle = m.isGold ? '#FFE599' : '#FFFFFF';
      c.beginPath();
      c.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  };
  rafId = requestAnimationFrame(loop);

  // Rotate Bible Verses smoothly every 6 seconds
  const verseWrap = container.querySelector('#motion-verse-wrap');
  const verseText = container.querySelector('#motion-verse-text');
  const verseRef = container.querySelector('#motion-verse-ref');

  const verseTimer = setInterval(() => {
    if (!active || !verseWrap) return;
    verseWrap.classList.add('is-fading');
    setTimeout(() => {
      if (!active) return;
      verseIdx = (verseIdx + 1) % VERSES.length;
      if (verseText) verseText.textContent = VERSES[verseIdx].text;
      if (verseRef) verseRef.textContent = VERSES[verseIdx].ref;
      verseWrap.classList.remove('is-fading');
    }, 480);
  }, 6000);

  // Controls
  container.querySelector('#motion-back-btn')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { });
    ctx.router.navigate('home');
  });

  container.querySelector('#motion-guests-btn')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { });
    ctx.router.navigate('participants');
  });

  container.querySelector('#motion-fs-btn')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    ctx.router.toggleFullscreen();
  });

  container.querySelector('#motion-tv-btn')?.addEventListener('click', () => {
    ctx.audio.sfx.click();
    const ok = ctx.tvSync?.openTvWindow('motion');
    if (ok) {
      setTimeout(() => ctx.tvSync?.send({ type: 'SHOW_MOTION' }), 350);
      showToast('Motion Screen is now on TV! You can prep guests & records here.', 'success', 4500);
      ctx.router.navigate('participants');
    } else {
      showToast('Pop-up blocked — allow pop-ups or use Fullscreen.', 'warning');
    }
  });

  return () => {
    active = false;
    clearInterval(verseTimer);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
