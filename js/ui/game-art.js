/**
 * GIFT FEST! — Custom Flat Editorial SVG Illustrations (Zero Gradients)
 * Used on the Home poster tiles and Game Modes gallery.
 */

const GAME_ART = {
  'mystery-box': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="108" rx="48" ry="8" fill="#000" fill-opacity="0.22"/>
      <!-- Box body -->
      <rect x="46" y="48" width="88" height="58" rx="8" fill="#FFF8EC"/>
      <rect x="82" y="48" width="16" height="58" fill="#E8C879"/>
      <rect x="46" y="70" width="88" height="14" fill="#E8C879"/>
      <!-- Tilted lid -->
      <g transform="rotate(-12 46 42)">
        <rect x="38" y="26" width="100" height="22" rx="6" fill="#F2E4C8"/>
        <rect x="80" y="26" width="16" height="22" fill="#D4AC50"/>
        <!-- Bow -->
        <path d="M88 26C76 26 66 10 76 6C84 3 88 18 88 26Z" fill="#E8C879"/>
        <path d="M88 26C100 26 110 10 100 6C92 3 88 18 88 26Z" fill="#F4DC9A"/>
      </g>
      <!-- Flat sparkles -->
      <path d="M142 22L145 30L153 33L145 36L142 44L139 36L131 33L139 30L142 22Z" fill="#F4DC9A"/>
      <circle cx="28" cy="64" r="5" fill="#F4DC9A" fill-opacity="0.85"/>
      <circle cx="156" cy="62" r="4" fill="#FFF8EC" fill-opacity="0.7"/>
    </svg>
  `,
  'lucky-spin': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="110" rx="38" ry="6" fill="#000" fill-opacity="0.24"/>
      <circle cx="90" cy="62" r="48" fill="#E8C879"/>
      <circle cx="90" cy="62" r="42" fill="#FFF8EC"/>
      <!-- Slices -->
      <path d="M90 62L90 20A42 42 0 0 1 126.4 41Z" fill="#8E2635"/>
      <path d="M90 62L126.4 41A42 42 0 0 1 126.4 83Z" fill="#E8C879"/>
      <path d="M90 62L126.4 83A42 42 0 0 1 90 104Z" fill="#1F6A4F"/>
      <path d="M90 62L90 104A42 42 0 0 1 53.6 83Z" fill="#B5384B"/>
      <path d="M90 62L53.6 83A42 42 0 0 1 53.6 41Z" fill="#D4AC50"/>
      <path d="M90 62L53.6 41A42 42 0 0 1 90 20Z" fill="#2A7F60"/>
      <!-- Hub & dots -->
      <circle cx="90" cy="62" r="12" fill="#FFF8EC"/>
      <circle cx="90" cy="62" r="7" fill="#8E2635"/>
      <!-- Pointer -->
      <path d="M90 28L79 6H101L90 28Z" fill="#8E2635"/>
      <circle cx="90" cy="11" r="3" fill="#FFF8EC"/>
      <circle cx="30" cy="40" r="4" fill="#F4DC9A"/>
      <circle cx="152" cy="84" r="5" fill="#FFF8EC" fill-opacity="0.75"/>
    </svg>
  `,
  'lucky-slots': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="110" rx="54" ry="7" fill="#000" fill-opacity="0.22"/>
      <!-- Lever -->
      <rect x="142" y="54" width="10" height="28" rx="4" fill="#FFF8EC"/>
      <rect x="148" y="34" width="6" height="32" rx="3" fill="#18382C"/>
      <circle cx="151" cy="30" r="10" fill="#8E2635"/>
      <circle cx="148" cy="27" r="3" fill="#FFF8EC" fill-opacity="0.55"/>
      <!-- Cabinet -->
      <rect x="30" y="20" width="114" height="86" rx="14" fill="#14382C"/>
      <rect x="38" y="28" width="98" height="16" rx="8" fill="#8E2635"/>
      <circle cx="52" cy="36" r="3" fill="#F4DC9A"/>
      <circle cx="68" cy="36" r="3" fill="#FFF8EC"/>
      <circle cx="87" cy="36" r="3" fill="#F4DC9A"/>
      <circle cx="106" cy="36" r="3" fill="#FFF8EC"/>
      <circle cx="122" cy="36" r="3" fill="#F4DC9A"/>
      <!-- Reels -->
      <rect x="40" y="52" width="28" height="44" rx="6" fill="#FFF8EC"/>
      <rect x="73" y="52" width="28" height="44" rx="6" fill="#FFF8EC"/>
      <rect x="106" y="52" width="28" height="44" rx="6" fill="#FFF8EC"/>
      <!-- Stars inside reels -->
      <path d="M54 62L57 70L65 70L58.5 75L61 83L54 78L47 83L49.5 75L43 70L51 70Z" fill="#8E2635"/>
      <path d="M87 62L90 70L98 70L91.5 75L94 83L87 78L80 83L82.5 75L76 70L84 70Z" fill="#C4932D"/>
      <path d="M120 62L123 70L131 70L124.5 75L127 83L120 78L113 83L115.5 75L109 70L117 70Z" fill="#8E2635"/>
      <rect x="34" y="72" width="106" height="3" fill="#E8C879" fill-opacity="0.7"/>
    </svg>
  `,
  'gift-grabber': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="110" rx="52" ry="6" fill="#000" fill-opacity="0.22"/>
      <!-- Frame -->
      <rect x="38" y="14" width="104" height="94" rx="10" fill="#14324D"/>
      <rect x="46" y="22" width="88" height="72" rx="6" fill="#DDF0FA"/>
      <!-- Cable & Claw -->
      <rect x="88" y="22" width="4" height="24" fill="#14324D"/>
      <rect x="78" y="42" width="24" height="10" rx="4" fill="#E8C879"/>
      <path d="M80 50C70 54 68 68 78 72" stroke="#14324D" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 50C110 54 112 68 102 72" stroke="#14324D" stroke-width="5" stroke-linecap="round"/>
      <!-- Held Gift -->
      <rect x="74" y="60" width="32" height="26" rx="5" fill="#8E2635"/>
      <rect x="87" y="60" width="6" height="26" fill="#F4DC9A"/>
      <rect x="74" y="70" width="32" height="6" fill="#F4DC9A"/>
      <!-- Bottom pit gifts -->
      <rect x="52" y="78" width="20" height="16" rx="3" fill="#E8C879"/>
      <rect x="108" y="76" width="20" height="18" rx="3" fill="#1F6A4F"/>
      <!-- Marquee bottom bar -->
      <rect x="38" y="94" width="104" height="14" rx="4" fill="#E8C879"/>
      <circle cx="58" cy="101" r="3" fill="#8E2635"/>
      <circle cx="122" cy="101" r="3" fill="#1F6A4F"/>
    </svg>
  `,
  'mystery-envelope': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="109" rx="54" ry="7" fill="#000" fill-opacity="0.22"/>
      <!-- Peeking card -->
      <rect x="52" y="18" width="76" height="58" rx="6" fill="#FFF8EC"/>
      <rect x="66" y="30" width="48" height="6" rx="3" fill="#E8C879"/>
      <rect x="74" y="42" width="32" height="5" rx="2.5" fill="#C9BD9E"/>
      <!-- Envelope back/body -->
      <rect x="34" y="44" width="112" height="60" rx="8" fill="#F2E4C8"/>
      <path d="M34 48L90 80L146 48V96C146 100.4 142.4 104 138 104H42C37.6 104 34 100.4 34 96V48Z" fill="#FFF8EC"/>
      <!-- Flap edge -->
      <path d="M34 48L90 80L146 48" stroke="#D4AC50" stroke-width="3" stroke-linejoin="round"/>
      <!-- Wax seal -->
      <circle cx="90" cy="76" r="14" fill="#8E2635"/>
      <circle cx="90" cy="76" r="9" fill="#B5384B"/>
      <path d="M90 70L92 74L96 74.5L93 77.5L93.8 81.5L90 79.5L86.2 81.5L87 77.5L84 74.5L88 74Z" fill="#F4DC9A"/>
      <circle cx="24" cy="36" r="4" fill="#F4DC9A"/>
      <path d="M154 24L156 30L162 32L156 34L154 40L152 34L146 32L152 30Z" fill="#FFF8EC"/>
    </svg>
  `,
  'grand-draw': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="109" rx="44" ry="7" fill="#000" fill-opacity="0.22"/>
      <!-- Handles -->
      <path d="M60 32H44C44 52 54 60 66 60" stroke="#E8C879" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M120 32H136C136 52 126 60 114 60" stroke="#E8C879" stroke-width="8" stroke-linecap="round" fill="none"/>
      <!-- Trophy cup -->
      <path d="M58 20H122V50C122 68 108 82 90 82C72 82 58 68 58 50V20Z" fill="#F4DC9A"/>
      <path d="M90 20H122V50C122 68 108 82 90 82V20Z" fill="#E8C879"/>
      <!-- Stem & base -->
      <rect x="83" y="80" width="14" height="16" fill="#D4AC50"/>
      <rect x="64" y="94" width="52" height="12" rx="4" fill="#FFF8EC"/>
      <!-- Star emblem -->
      <path d="M90 36L94 46L104 46L96 52L99 62L90 56L81 62L84 52L76 46L86 46Z" fill="#8E2635"/>
      <!-- Confetti dots -->
      <rect x="28" y="24" width="8" height="8" rx="2" transform="rotate(20 28 24)" fill="#F4DC9A"/>
      <rect x="148" y="68" width="9" height="9" rx="2" transform="rotate(-18 148 68)" fill="#FFF8EC"/>
      <circle cx="146" cy="22" r="5" fill="#E8C879"/>
      <circle cx="34" cy="76" r="4" fill="#FFF8EC"/>
    </svg>
  `,
  'prize-drop': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="34" y="14" width="112" height="94" rx="10" fill="#102820" stroke="#E8C879" stroke-width="3"/>
      <!-- Puck -->
      <circle cx="90" cy="30" r="10" fill="#F4DC9A" stroke="#8E2635" stroke-width="3"/>
      <!-- Pegs -->
      <circle cx="70" cy="52" r="4" fill="#FFF8EC"/>
      <circle cx="110" cy="52" r="4" fill="#FFF8EC"/>
      <circle cx="56" cy="72" r="4" fill="#FFF8EC"/>
      <circle cx="90" cy="72" r="4" fill="#FFF8EC"/>
      <circle cx="124" cy="72" r="4" fill="#FFF8EC"/>
      <!-- Bottom prize buckets -->
      <rect x="42" y="88" width="28" height="14" rx="3" fill="#8E2635"/>
      <rect x="76" y="88" width="28" height="14" rx="3" fill="#E8C879"/>
      <rect x="110" y="88" width="28" height="14" rx="3" fill="#1D6A4E"/>
    </svg>
  `,
  'balloon-pop': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Strings -->
      <path d="M58 76C58 92 66 98 62 110" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round"/>
      <path d="M90 70C90 88 94 98 90 112" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round"/>
      <path d="M122 76C122 92 114 98 118 110" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round"/>
      <!-- Left balloon -->
      <ellipse cx="58" cy="48" rx="22" ry="28" fill="#E8C879"/>
      <ellipse cx="51" cy="38" rx="5" ry="9" fill="#FFF8EC" fill-opacity="0.45"/>
      <!-- Right balloon -->
      <ellipse cx="122" cy="48" rx="22" ry="28" fill="#224E8A"/>
      <ellipse cx="115" cy="38" rx="5" ry="9" fill="#FFF8EC" fill-opacity="0.4"/>
      <!-- Center front balloon -->
      <ellipse cx="90" cy="42" rx="25" ry="31" fill="#9E2438" stroke="#FFF8EC" stroke-width="2"/>
      <ellipse cx="82" cy="31" rx="6" ry="10" fill="#FFF8EC" fill-opacity="0.35"/>
      <!-- Star -->
      <path d="M148 22L151 28L157 29L152 33L153 39L148 36L143 39L144 33L139 29L145 28Z" fill="#F4DC9A"/>
    </svg>
  `,
  'dice-roll': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="108" rx="54" ry="7" fill="#000" fill-opacity="0.22"/>
      <!-- Back die -->
      <g transform="rotate(-12 62 56)">
        <rect x="34" y="28" width="54" height="54" rx="10" fill="#FFF8EC"/>
        <circle cx="48" cy="42" r="5" fill="#8E2635"/>
        <circle cx="74" cy="42" r="5" fill="#8E2635"/>
        <circle cx="61" cy="55" r="5" fill="#8E2635"/>
        <circle cx="48" cy="68" r="5" fill="#8E2635"/>
        <circle cx="74" cy="68" r="5" fill="#8E2635"/>
      </g>
      <!-- Front die -->
      <g transform="rotate(10 116 62)">
        <rect x="88" y="34" width="56" height="56" rx="10" fill="#E8C879" stroke="#FFF8EC" stroke-width="2"/>
        <circle cx="102" cy="48" r="5" fill="#142620"/>
        <circle cx="130" cy="48" r="5" fill="#142620"/>
        <circle cx="102" cy="62" r="5" fill="#142620"/>
        <circle cx="130" cy="62" r="5" fill="#142620"/>
        <circle cx="102" cy="76" r="5" fill="#142620"/>
        <circle cx="130" cy="76" r="5" fill="#142620"/>
      </g>
    </svg>
  `,
  'golden-scratch': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="108" rx="58" ry="7" fill="#000" fill-opacity="0.22"/>
      <!-- Ticket base -->
      <rect x="26" y="24" width="128" height="74" rx="10" fill="#FFF8EC" stroke="#E8C879" stroke-width="3"/>
      <!-- Gold foil scratch strip -->
      <rect x="38" y="42" width="104" height="38" rx="6" fill="#E8C879"/>
      <!-- Revealed zigzag scratch path -->
      <path d="M46 66L62 50L78 68L98 48L116 68L134 52" stroke="#8E2635" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Coin -->
      <circle cx="138" cy="30" r="14" fill="#F4DC9A" stroke="#8E2635" stroke-width="3"/>
      <circle cx="138" cy="30" r="7" fill="#D4AC50"/>
    </svg>
  `,
  'treasure-chest': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="90" cy="108" rx="54" ry="7" fill="#000" fill-opacity="0.24"/>
      <!-- Chest lower box -->
      <rect x="40" y="56" width="100" height="48" rx="8" fill="#704218" stroke="#E8C879" stroke-width="3"/>
      <rect x="56" y="56" width="10" height="48" fill="#E8C879"/>
      <rect x="114" y="56" width="10" height="48" fill="#E8C879"/>
      <!-- Dome lid -->
      <path d="M40 56C40 32 58 24 90 24C122 24 140 32 140 56H40Z" fill="#8C5420" stroke="#E8C879" stroke-width="3"/>
      <rect x="56" y="26" width="10" height="30" fill="#E8C879"/>
      <rect x="114" y="26" width="10" height="30" fill="#E8C879"/>
      <!-- Brass lock plate -->
      <rect x="78" y="48" width="24" height="22" rx="4" fill="#F4DC9A" stroke="#142620" stroke-width="2"/>
      <circle cx="90" cy="57" r="3.5" fill="#142620"/>
      <rect x="88.5" y="59" width="3" height="6" fill="#142620"/>
    </svg>
  `,
  'horse-race': `
    <svg class="poster-art" viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- Track lanes -->
      <rect x="24" y="24" width="132" height="72" rx="8" fill="#102820" stroke="#E8C879" stroke-width="2.5"/>
      <line x1="24" y1="48" x2="156" y2="48" stroke="#FFF8EC" stroke-opacity="0.22" stroke-dasharray="6 4"/>
      <line x1="24" y1="72" x2="156" y2="72" stroke="#FFF8EC" stroke-opacity="0.22" stroke-dasharray="6 4"/>
      <!-- Checkered finish line -->
      <rect x="132" y="26" width="8" height="68" fill="#FFF8EC"/>
      <rect x="132" y="26" width="8" height="12" fill="#142620"/>
      <rect x="132" y="50" width="8" height="12" fill="#142620"/>
      <rect x="132" y="74" width="8" height="12" fill="#142620"/>
      <!-- Racers -->
      <rect x="52" y="30" width="30" height="12" rx="6" fill="#E8C879"/>
      <circle cx="82" cy="36" r="5" fill="#FFF8EC"/>
      <rect x="82" y="54" width="34" height="12" rx="6" fill="#C4454D"/>
      <circle cx="116" cy="60" r="5" fill="#F4DC9A"/>
      <rect x="42" y="78" width="30" height="12" rx="6" fill="#3A966E"/>
      <circle cx="72" cy="84" r="5" fill="#FFF8EC"/>
    </svg>
  `,
  'secret-santa': `
    <svg class="tool-art" viewBox="0 0 88 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="12" y="16" width="64" height="44" rx="8" fill="#FFF8EC"/>
      <path d="M12 22L44 42L76 22" stroke="#D4AC50" stroke-width="3"/>
      <circle cx="44" cy="40" r="11" fill="#8E2635"/>
      <path d="M40 40V37C40 34.8 41.8 33 44 33C46.2 33 48 34.8 48 37V40" stroke="#FFF8EC" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="38" y="40" width="12" height="9" rx="2" fill="#F4DC9A"/>
    </svg>
  `,
  'gift-order': `
    <svg class="tool-art" viewBox="0 0 88 72" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="10" y="12" width="68" height="14" rx="5" fill="#E8C879"/>
      <circle cx="20" cy="19" r="4" fill="#142620"/>
      <rect x="30" y="16" width="38" height="6" rx="3" fill="#142620" fill-opacity="0.72"/>
      <rect x="10" y="30" width="68" height="14" rx="5" fill="#FFF8EC"/>
      <circle cx="20" cy="37" r="4" fill="#8E2635"/>
      <rect x="30" y="34" width="32" height="6" rx="3" fill="#142620" fill-opacity="0.45"/>
      <rect x="10" y="48" width="68" height="14" rx="5" fill="#F2E4C8"/>
      <circle cx="20" cy="55" r="4" fill="#1F6A4F"/>
      <rect x="30" y="52" width="40" height="6" rx="3" fill="#142620" fill-opacity="0.45"/>
    </svg>
  `,
};

export function gameArt(id) {
  return GAME_ART[id] || GAME_ART['mystery-box'];
}
