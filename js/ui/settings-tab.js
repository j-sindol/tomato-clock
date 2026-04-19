import '../storage.js';
import { loadSettings, saveSettings, DEFAULTS } from '../settings.js';

const TAB = document.getElementById('tab-settings');

// Render the settings tab content
function render(s) {
  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl"><span class="t">TOMATO</span> <span class="c">CLOCK</span></span>
    </div>
    <div style="flex:1;overflow-y:auto;padding:8px 12px 12px">

      <div class="settings-group">
        <div class="settings-group-header">타이머 설정</div>
        <div class="settings-row">
          <span class="settings-label">집중</span>
          ${stepper('workMin', s.workMin, 1, 60, '분')}
        </div>
        <div class="settings-row">
          <span class="settings-label">짧은 휴식</span>
          ${stepper('shortMin', s.shortMin, 1, 30, '분')}
        </div>
        <div class="settings-row">
          <span class="settings-label">긴 휴식</span>
          ${stepper('longMin', s.longMin, 1, 60, '분')}
        </div>
        <div class="settings-row">
          <span class="settings-label">긴 휴식 주기</span>
          ${stepper('longAfter', s.longAfter, 2, 8, '회')}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header">자동 시작</div>
        <div class="settings-row">
          <span class="settings-label">휴식 자동 시작</span>
          ${toggle('autoStartBreak', s.autoStartBreak)}
        </div>
        <div class="settings-row">
          <span class="settings-label">집중 자동 시작</span>
          ${toggle('autoStartWork', s.autoStartWork)}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header">알림</div>
        <div class="settings-row">
          <span class="settings-label">소리 알림</span>
          ${toggle('sound', s.sound)}
        </div>
        <div class="settings-row">
          <span class="settings-label">하루 목표</span>
          ${stepper('dailyGoal', s.dailyGoal, 1, 20, '개')}
        </div>
      </div>

      <div style="text-align:center;font-size:9px;color:#a09880;padding:8px 0 4px">
        Tomato Clock v1.0.0 · 신돌
      </div>
    </div>
  `;
  bindEvents(s);
}

// Generate stepper HTML
function stepper(key, val, min, max, unit) {
  return `
    <div class="stepper" data-key="${key}" data-min="${min}" data-max="${max}">
      <button class="step-btn" data-action="dec">−</button>
      <span class="step-val">${val}<span class="step-unit">${unit}</span></span>
      <button class="step-btn" data-action="inc">+</button>
    </div>
  `;
}

// Generate toggle HTML
function toggle(key, val) {
  return `<button class="toggle ${val ? 'on' : 'off'}" data-key="${key}" aria-pressed="${val}"></button>`;
}

// Bind click events after render
function bindEvents(s) {
  // Stepper buttons
  TAB.querySelectorAll('.stepper').forEach(el => {
    const key = el.dataset.key;
    const min = Number(el.dataset.min);
    const max = Number(el.dataset.max);
    el.querySelector('[data-action="dec"]').addEventListener('click', async () => {
      const newVal = Math.max(min, s[key] - 1);
      if (newVal === s[key]) return;
      await saveSettings({ [key]: newVal });
      s[key] = newVal;
      render(s);
    });
    el.querySelector('[data-action="inc"]').addEventListener('click', async () => {
      const newVal = Math.min(max, s[key] + 1);
      if (newVal === s[key]) return;
      await saveSettings({ [key]: newVal });
      s[key] = newVal;
      render(s);
    });
  });

  // Toggle buttons
  TAB.querySelectorAll('.toggle').forEach(btn => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.key;
      const newVal = !s[key];
      await saveSettings({ [key]: newVal });
      s[key] = newVal;
      render(s);
    });
  });
}

// Initialize: load settings, render, and re-render on tab activation
async function init() {
  const s = await loadSettings();
  render(s);
  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'settings') {
      const fresh = await loadSettings();
      render(fresh);
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
