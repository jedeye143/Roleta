# GIFT FEST! — The Ultimate Year-End Gift Exchange Experience

A premium, modular, 100% offline-capable interactive party game application built with clean **HTML5**, **CSS3**, and **ES6+ JavaScript Modules** — designed for live TV/projector hosting at year-end celebrations.

---

## Quick Start

Because the app uses standard ES Modules (`<script type="module">`), open it through a lightweight local HTTP server (no build step or npm install required):

**Option A — Python (built-in)**
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in Chrome, Edge, Firefox, or Safari.

**Option B — Node.js**
```bash
npx serve . -l 8080
```

**Option C — VS Code**
Open the folder and click **Go Live** (Live Server extension) on `index.html`.

> Once loaded, GIFT FEST! requires zero internet connection, zero accounts, and zero external APIs. All audio effects, music, icons, themes, and particle effects run locally in your browser.

---

## Features

- **4 Festive Themes** (switch anytime without losing data): Classic Holiday, Winter Wonderland, Elegant Gold, and Year-End Celebration.
- **Complete Participant Manager**: Single add, bulk paste, CSV/TXT import, CSV export, edit, delete with confirmation, search, group & status filters, duplicate display-name detection, and unique internal UUIDs for every participant.
- **6 Fully Functional Game Modes** (all driven by one centralized CSPRNG selection engine):
  1. **Mystery Gift Box** *(Signature)* — 3D wrapped presents with shaking anticipation, flying lids, and ribbon bursts.
  2. **Lucky Spin** — HiDPI Canvas spinning wheel with glowing bezel lights, synchronized pointer ticks, and exact angle math.
  3. **Holiday Lucky Slots** — Three-reel slot cabinet with staggered stops and bounce lock.
  4. **Gift Grabber** — Arcade claw machine that slides, drops, grabs, carries, and deposits a present into the drop chute.
  5. **Mystery Envelope** — Luxury wax-sealed envelopes with customizable styles (Mixed, Crimson Gold, Ivory Seal, Emerald Foil, Midnight Navy).
  6. **Grand Draw** — Game-show spotlight stage with a 3-2-1 countdown, rapid cycling drum, and fireworks finale.
- **Fair Centralized Selection Engine**: Uses `crypto.getRandomValues()` with rejection sampling (zero modulo bias), action locking against double-clicks, Elimination / Non-Elimination / Manual Confirmation modes, and full Undo support.
- **Secret Gifter Assignment**: Guaranteed valid derangement algorithm (every participant gives 1, receives 1, zero self-assignments, zero duplicates) with Privacy Mode, private individual peek modal, CSV export, and printable host list.
- **Gift Order Randomizer**: Separate session that shuffles all participants, reveals turns one by one, supports reshuffling before confirmation, and prints cleanly.
- **Results & History**: Searchable, session-filtered audit log with timestamps, undo last draw, CSV export, and safe confirmation before clearing.
- **Offline Web Audio API Sound Engine**: Master/music/SFX volume sliders, per-category toggles, festive music-box loop, wheel ticks, box/envelope openings, slot stops, claw sounds, countdown beeps, fanfare, applause, and fireworks.
- **Full-Screen Presentation Mode**: Hides admin chrome for clean TV/projector hosting, with large typography and keyboard shortcuts.
- **Persistent Storage & Backup**: Auto-saves to `localStorage`, restores ongoing games after refresh, handles corrupted data gracefully, and supports full JSON backup export/import.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` / `Enter` | Trigger draw on game stage or continue from reveal overlay |
| `F` | Toggle Full-Screen Presentation Mode |
| `M` | Mute / Unmute all audio |
| `Esc` | Dismiss modal or reveal overlay |

---

## Modular Architecture

```
roleta/
├── index.html                    # Clean semantic HTML shell (zero inline JS/CSS)
├── manifest.json                 # Standalone web app metadata
├── README.md
├── css/
│   ├── tokens.css                # Design tokens & 4 theme palettes
│   ├── base.css                  # Reset, typography, ambient bg, print rules
│   ├── components.css            # Buttons, cards, modals, toasts, toggles
│   ├── navigation.css            # Header & mobile navigation drawer
│   ├── views.css                 # Home, Participants, Modes, History, Santa, Order, Settings
│   ├── stage.css                 # Stage HUD, reveal overlay, final celebration
│   └── games/                    # Dedicated CSS per game mode
└── js/
    ├── main.js                   # App bootstrap, event wiring, keyboard shortcuts
    ├── core/                     # Constants, CSPRNG, SelectionEngine, Store, Router, I/O
    ├── audio/                    # Web Audio engine, synthesized SFX, music box loop
    ├── effects/                  # Snow/sparkles & confetti/fireworks canvases
    ├── ui/                       # Offline SVG icons, DOM/XSS helpers, toast, modal, reveal, print
    ├── views/                    # 7 application view modules
    └── games/                    # Stage controller + 6 independent game-mode modules
```

---

## Security & Fairness Notes

- Participant names are strictly escaped (`escapeHtml` / `textContent`) everywhere to prevent XSS.
- CSV exports neutralize formula-injection prefixes (`=`, `+`, `-`, `@`).
- No data is ever transmitted to external servers.
- Every game mode determines the winner **before** starting its animation; animations strictly visualize the already-selected CSPRNG result.

# Taguy-Roleta
