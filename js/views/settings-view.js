/**
 * GIFT FEST! — Settings & Customization View
 */

import { GAME_MODES, THEMES } from '../core/constants.js';
import { exportFullBackupJson } from '../core/data-io.js';
import { iconSvg } from '../ui/icons.js';
import { confirmDialog } from '../ui/modal.js';
import { showToast } from '../ui/toast.js';

export function renderSettingsView(container, ctx) {
  const s = ctx.store.getState().settings;
  const a = s.audio;

  container.innerHTML = `
    <div class="page-pad view-enter">
      <div class="view-header">
        <div>
          <span class="view-eyebrow">${iconSvg('settings')} Customization &amp; Audio</span>
          <h1 class="view-title">Settings</h1>
          <p class="view-subtitle">All preferences, themes, and audio controls save automatically to your browser without losing party data.</p>
        </div>
      </div>

      <div class="settings-grid">
        <!-- Theme Picker -->
        <section class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${iconSvg('sparkles')} Theme Palette</h2>
          </div>
          <div class="theme-picker">
            ${THEMES.map((t) => `
              <button type="button" class="theme-swatch${s.theme === t.id ? ' is-active' : ''}" data-theme-id="${t.id}">
                <div class="theme-swatch__dots">
                  ${t.swatches.map((c) => `<i style="background:${c}"></i>`).join('')}
                </div>
                <span class="theme-swatch__label">${t.name}</span>
                <span class="text-muted" style="font-size:0.78rem;">${t.description}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Gameplay & Selection -->
        <section class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${iconSvg('trophy')} Selection &amp; Display</h2>
          </div>
          <div class="stack">
            <div class="field">
              <label for="set-behavior">Selection Behavior</label>
              <select id="set-behavior" class="select">
                <option value="elimination" ${s.selectionBehavior === 'elimination' ? 'selected' : ''}>Elimination Mode (remove after draw)</option>
                <option value="non-elimination" ${s.selectionBehavior === 'non-elimination' ? 'selected' : ''}>Non-Elimination Mode (allow repeats)</option>
                <option value="manual" ${s.selectionBehavior === 'manual' ? 'selected' : ''}>Manual Confirmation (ask host each time)</option>
              </select>
            </div>
            <div class="field">
              <label for="set-name-format">Name Display Format</label>
              <select id="set-name-format" class="select">
                <option value="full" ${s.nameFormat === 'full' ? 'selected' : ''}>Full Name (Elena Carter)</option>
                <option value="first-initial" ${s.nameFormat === 'first-initial' ? 'selected' : ''}>First Name + Initial (Elena C.)</option>
                <option value="uppercase" ${s.nameFormat === 'uppercase' ? 'selected' : ''}>UPPERCASE (ELENA CARTER)</option>
              </select>
            </div>
            <div class="field">
              <label for="set-anim">Animation Intensity</label>
              <select id="set-anim" class="select">
                <option value="high" ${s.animationIntensity === 'high' ? 'selected' : ''}>High (Extra Snow &amp; Sparkles)</option>
                <option value="normal" ${s.animationIntensity === 'normal' ? 'selected' : ''}>Normal (Balanced)</option>
                <option value="reduced" ${s.animationIntensity === 'reduced' ? 'selected' : ''}>Reduced Motion (Accessibility)</option>
              </select>
            </div>
            <div class="setting-row">
              <div class="setting-row__info">
                <strong>Confetti &amp; Fireworks</strong>
                <span>Trigger celebratory bursts on winner reveals</span>
              </div>
              <label class="toggle">
                <input type="checkbox" id="set-confetti" ${s.confettiEnabled ? 'checked' : ''} />
                <span class="toggle-track"></span>
              </label>
            </div>
          </div>
        </section>

        <!-- Audio Mixer -->
        <section class="panel">
          <div class="panel-header">
            <h2 class="panel-title">${iconSvg('volume-2')} Sound &amp; Audio Mixer</h2>
            <button type="button" class="btn btn--sm btn--ghost" id="set-test-audio">Test Sound</button>
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>Mute All Audio</strong><span>Silence music and all effects</span></div>
            <label class="toggle"><input type="checkbox" id="aud-muted" ${a.muted ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="setting-row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; font-size:0.88rem;">
              <strong>Master Volume</strong><span>${Math.round(a.masterVolume * 100)}%</span>
            </div>
            <input type="range" class="range-slider" id="aud-master-vol" min="0" max="1" step="0.05" value="${a.masterVolume}" />
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>Background Music Box</strong><span>Gentle holiday melody loop</span></div>
            <label class="toggle"><input type="checkbox" id="aud-music" ${a.musicEnabled ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="setting-row" style="flex-direction:column; align-items:stretch;">
            <div style="display:flex; justify-content:space-between; font-size:0.88rem;">
              <strong>Music Volume</strong><span>${Math.round(a.musicVolume * 100)}%</span>
            </div>
            <input type="range" class="range-slider" id="aud-music-vol" min="0" max="1" step="0.05" value="${a.musicVolume}" />
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>Sound Effects</strong><span>Clicks, spins, openings, fanfare</span></div>
            <label class="toggle"><input type="checkbox" id="aud-sfx" ${a.sfxEnabled ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>UI Click Sounds</strong><span>Subtle feedback on buttons</span></div>
            <label class="toggle"><input type="checkbox" id="aud-ui" ${a.uiSounds ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>Game Action Sounds</strong><span>Ticks, reels, claw, countdown</span></div>
            <label class="toggle"><input type="checkbox" id="aud-game" ${a.gameSounds ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="setting-row">
            <div class="setting-row__info"><strong>Celebration Sounds</strong><span>Fanfare, applause &amp; fireworks</span></div>
            <label class="toggle"><input type="checkbox" id="aud-celeb" ${a.celebrationSounds ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
        </section>

        <!-- Mode Availability & Data Backup -->
        <section class="panel stack">
          <div>
            <div class="panel-header">
              <h2 class="panel-title">${iconSvg('layers')} Game Mode Availability</h2>
            </div>
            ${GAME_MODES.map((m) => `
              <div class="setting-row">
                <div class="setting-row__info"><strong>${m.name}</strong></div>
                <label class="toggle">
                  <input type="checkbox" data-mode-toggle="${m.id}" ${s.enabledModes.includes(m.id) ? 'checked' : ''} />
                  <span class="toggle-track"></span>
                </label>
              </div>
            `).join('')}
          </div>

          <div style="padding-top:var(--space-3); border-top:1px solid var(--border-subtle);">
            <h3 style="font-size:1.1rem; margin-bottom:var(--space-3);">Data Backup &amp; Reset</h3>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn btn--ghost" id="set-export-json">${iconSvg('download')} Export Backup JSON</button>
              <button type="button" class="btn btn--ghost" id="set-import-json">${iconSvg('upload')} Import Backup</button>
              <input type="file" id="set-backup-file" accept=".json,application/json" hidden />
              <button type="button" class="btn btn--danger" id="set-reset-all">${iconSvg('trash')} Full Reset</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  // Theme
  container.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const themeId = btn.getAttribute('data-theme-id');
      ctx.store.updateSettings({ theme: themeId });
      ctx.audio.sfx.click();
      showToast('Theme updated!', 'success');
      renderSettingsView(container, ctx);
    });
  });

  // Gameplay controls
  container.querySelector('#set-behavior')?.addEventListener('change', (e) => {
    ctx.store.updateSettings({ selectionBehavior: e.target.value });
    showToast('Selection behavior saved.', 'success');
  });
  container.querySelector('#set-name-format')?.addEventListener('change', (e) => {
    ctx.store.updateSettings({ nameFormat: e.target.value });
  });
  container.querySelector('#set-anim')?.addEventListener('change', (e) => {
    ctx.store.updateSettings({ animationIntensity: e.target.value });
  });
  container.querySelector('#set-confetti')?.addEventListener('change', (e) => {
    ctx.store.updateSettings({ confettiEnabled: e.target.checked });
  });

  // Audio controls
  const updateAudio = (partial) => ctx.store.updateSettings({ audio: partial });
  container.querySelector('#aud-muted')?.addEventListener('change', (e) => updateAudio({ muted: e.target.checked }));
  container.querySelector('#aud-master-vol')?.addEventListener('input', (e) => {
    updateAudio({ masterVolume: parseFloat(e.target.value) });
    e.target.previousElementSibling.lastElementChild.textContent = `${Math.round(e.target.value * 100)}%`;
  });
  container.querySelector('#aud-music')?.addEventListener('change', (e) => {
    ctx.audio.unlock();
    updateAudio({ musicEnabled: e.target.checked });
  });
  container.querySelector('#aud-music-vol')?.addEventListener('input', (e) => {
    updateAudio({ musicVolume: parseFloat(e.target.value) });
    e.target.previousElementSibling.lastElementChild.textContent = `${Math.round(e.target.value * 100)}%`;
  });
  container.querySelector('#aud-sfx')?.addEventListener('change', (e) => updateAudio({ sfxEnabled: e.target.checked }));
  container.querySelector('#aud-ui')?.addEventListener('change', (e) => updateAudio({ uiSounds: e.target.checked }));
  container.querySelector('#aud-game')?.addEventListener('change', (e) => updateAudio({ gameSounds: e.target.checked }));
  container.querySelector('#aud-celeb')?.addEventListener('change', (e) => updateAudio({ celebrationSounds: e.target.checked }));
  container.querySelector('#set-test-audio')?.addEventListener('click', () => {
    ctx.audio.unlock();
    ctx.audio.sfx.winnerFanfare();
  });

  // Game mode toggles
  container.querySelectorAll('[data-mode-toggle]').forEach((chk) => {
    chk.addEventListener('change', () => {
      const id = chk.getAttribute('data-mode-toggle');
      const current = new Set(ctx.store.getState().settings.enabledModes);
      if (chk.checked) {
        current.add(id);
      } else if (current.size <= 1) {
        chk.checked = true;
        showToast('At least one game mode must remain enabled.', 'warning');
        return;
      } else {
        current.delete(id);
      }
      ctx.store.updateSettings({ enabledModes: [...current] });
    });
  });

  // Backup / Import / Reset
  container.querySelector('#set-export-json')?.addEventListener('click', () => {
    exportFullBackupJson(ctx.store.getState());
    showToast('Backup JSON downloaded!', 'success');
  });

  container.querySelector('#set-import-json')?.addEventListener('click', () => {
    container.querySelector('#set-backup-file')?.click();
  });

  container.querySelector('#set-backup-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
        ctx.store.importFullBackup(parsed);
        showToast('Backup restored successfully!', 'success');
        renderSettingsView(container, ctx);
      } catch {
        showToast('Could not import file — invalid backup JSON.', 'danger');
      }
    };
    reader.readAsText(file);
  });

  container.querySelector('#set-reset-all')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Perform Full Reset?',
      message: 'This erases all participants, history, Secret Gifter pairs, gift order, and settings. Export a backup first if needed.',
      confirmLabel: 'Erase Everything',
      danger: true,
    });
    if (ok) {
      ctx.store.resetAll();
      showToast('Application reset to defaults.', 'info');
      renderSettingsView(container, ctx);
    }
  });
}
