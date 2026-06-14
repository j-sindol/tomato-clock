import '../storage.js';
import { loadSettings, saveSettings } from '../settings.js';
import { getStorage, setStorage } from '../storage.js';

const TAB = document.getElementById('tab-settings');

function render(s) {
  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl" style="font-size:12px"><span class="t">TOMATO</span><span class="c"> CLOCK</span></span>
    </div>
    <div style="flex:1;overflow-y:auto;padding:6px 12px 8px">

      <div class="settings-group">
        <div class="settings-group-header">타이머 시간</div>
        <div class="settings-row">
          <span class="settings-label">집중 시간 🍅</span>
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
          ${stepper('longAfter', s.longAfter, 2, 8, '회', true)}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header">자동 시작</div>
        <div class="settings-row">
          <span class="settings-label">집중 후 휴식 자동 시작</span>
          ${toggle('autoStartBreak', s.autoStartBreak)}
        </div>
        <div class="settings-row">
          <span class="settings-label">휴식 후 집중 자동 시작</span>
          ${toggle('autoStartWork', s.autoStartWork)}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header">알림</div>
        <div class="settings-row">
          <span class="settings-label">알림 소리</span>
          ${toggle('sound', s.sound)}
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-group-header">데이터</div>
        <div class="settings-row" id="btn-clear-stats" style="cursor:pointer">
          <span class="settings-label" style="color:#a09880">통계 초기화</span>
          <svg fill="none" stroke="#c0bbb4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
        <div class="settings-row" id="btn-clear-tasks" style="cursor:pointer">
          <span class="settings-label" style="color:#a09880">할일 전체 삭제</span>
          <svg fill="none" stroke="#c0bbb4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
      </div>

      <div style="text-align:center;padding:6px 0 2px">
        <span style="font-size:8.5px;color:#c0bbb4;letter-spacing:0.5px">Tomato Clock v1.0.7 · 신돌</span>
      </div>
    </div>
  `;
  bindEvents(s);
}

function stepper(key, val, min, max, unit, showEmoji = false) {
  return `
    <div class="stepper" data-key="${key}" data-min="${min}" data-max="${max}">
      <button class="step-btn" data-action="dec">−</button>
      <div class="step-val" style="${showEmoji ? 'gap:2px' : ''}">
        ${showEmoji ? '<span style="font-size:11px;line-height:1">🍅</span>' : ''}<span>${val}</span>
      </div>
      <span class="step-unit">${unit}</span>
      <button class="step-btn" data-action="inc">+</button>
    </div>
  `;
}

function toggle(key, val) {
  return `<button class="toggle ${val ? 'on' : 'off'}" data-key="${key}" aria-pressed="${val}"></button>`;
}

function bindEvents(s) {
  TAB.querySelectorAll('.stepper').forEach(el => {
    const key = el.dataset.key;
    const min = Number(el.dataset.min);
    const max = Number(el.dataset.max);
    el.querySelector('[data-action="dec"]').addEventListener('click', async () => {
      const v = Math.max(min, s[key] - 1);
      if (v === s[key]) return;
      await saveSettings({ [key]: v });
      s[key] = v;
      render(s);
    });
    el.querySelector('[data-action="inc"]').addEventListener('click', async () => {
      const v = Math.min(max, s[key] + 1);
      if (v === s[key]) return;
      await saveSettings({ [key]: v });
      s[key] = v;
      render(s);
    });
  });

  TAB.querySelectorAll('.toggle').forEach(btn => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.key;
      const v = !s[key];
      await saveSettings({ [key]: v });
      s[key] = v;
      render(s);
    });
  });

  TAB.querySelector('#btn-clear-stats')?.addEventListener('click', async () => {
    if (!confirm('통계를 모두 초기화할까요?')) return;
    await setStorage('statsLog', {});
    // pomCount도 함께 리셋
    const timerState = await getStorage('timer');
    if (timerState) await setStorage('timer', { ...timerState, pomCount: 0 });
    alert('통계가 초기화됐어요');
  });

  TAB.querySelector('#btn-clear-tasks')?.addEventListener('click', async () => {
    if (!confirm('할일을 전체 삭제할까요?')) return;
    await setStorage('tasks', []);
    alert('할일이 모두 삭제됐어요');
  });
}

async function init() {
  const s = await loadSettings();
  render(s);
  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'settings') render(await loadSettings());
  });
}

document.addEventListener('DOMContentLoaded', init);
