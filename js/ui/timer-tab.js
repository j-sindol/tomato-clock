import { getStorage, setStorage } from '../storage.js';
import { loadSettings } from '../settings.js';
import { loadTimer, saveTimer, phaseDuration, nextPhase } from '../timer.js';
import { incrementDone } from '../tasks.js';
import { recordPomodoro } from '../stats.js';
import { handAngle, formatTime } from '../dial.js';
import { switchTab } from './nav.js';

const TAB = document.getElementById('tab-timer');

let _state = null;
let _settings = null;
let _intervalId = null;

function totalSecs(phase, s) {
  return phaseDuration(phase, s);
}

function currentSecsLeft() {
  if (!_state.running || !_state.endTime) return _state.secsLeft;
  return Math.max(0, Math.ceil((_state.endTime - Date.now()) / 1000));
}

function bigWedge(fraction) {
  const f = Math.max(0, Math.min(1, fraction));
  if (f <= 0) return '';
  if (f >= 1) return 'M 100 28 A 72 72 0 1 1 99.999 28 Z';
  const end = -Math.PI / 2 + f * 2 * Math.PI;
  const x2 = (100 + 72 * Math.cos(end)).toFixed(3);
  const y2 = (100 + 72 * Math.sin(end)).toFixed(3);
  return `M 100 100 L 100 28 A 72 72 0 ${f > 0.5 ? 1 : 0} 1 ${x2} ${y2} Z`;
}

function render() {
  if (!_state || !_settings) return;
  const secsLeft = currentSecsLeft();
  const total = totalSecs(_state.phase, _settings);
  const fraction = (total - secsLeft) / total;
  const angle = handAngle(secsLeft, total);

  const cycle = _settings.longAfter || 4;
  const dotsActive = _state.pomCount % cycle;
  const dots = Array.from({ length: cycle }, (_, i) =>
    `<span style="font-size:14px;opacity:${i < dotsActive ? '1' : '0.25'}">🍅</span>`
  ).join('');

  const phases = [
    { id: 'work', label: '집중' },
    { id: 'short', label: '짧은 휴식' },
    { id: 'long', label: '긴 휴식' },
  ];
  const segBtns = phases.map(p =>
    `<button class="seg-btn${_state.phase === p.id ? ' active' : ''}" data-phase="${p.id}">${p.label}</button>`
  ).join('');

  const majorTicks = Array.from({ length: 12 }, (_, i) =>
    `<line x1="100" y1="6" x2="100" y2="15" transform="rotate(${i * 30} 100 100)" stroke="#8a8070" stroke-width="1.8"/>`
  ).join('');

  const minorTicks = [];
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    minorTicks.push(`<line x1="100" y1="6" x2="100" y2="11" transform="rotate(${i * 6} 100 100)" stroke="#c0bbb4" stroke-width="0.9"/>`);
  }

  const wedge = bigWedge(fraction);

  TAB.innerHTML = `
    <div class="topbar" style="justify-content:flex-start">
      <span class="ttl" style="font-size:16px"><span class="t">TOMATO</span><span class="c"> CLOCK</span></span>
    </div>
    <div class="seg-ctrl">${segBtns}</div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px 0 12px">
      <div class="dial-wrapper" id="dial-wrapper">
        <svg viewBox="0 0 200 200" width="174" height="174">
          <defs><clipPath id="ci"><circle cx="100" cy="100" r="72"/></clipPath></defs>
          <circle cx="100" cy="100" r="94" fill="#fff" stroke="#ddd8c8" stroke-width="1.5"/>
          <circle cx="100" cy="100" r="72" fill="#fff"/>
          ${wedge
            ? `<path id="dial-wedge" d="${wedge}" fill="var(--ewha-green)" opacity="0.88" clip-path="url(#ci)"/>`
            : `<path id="dial-wedge" d="" fill="var(--ewha-green)" opacity="0.88" clip-path="url(#ci)" style="display:none"/>`}
          ${majorTicks}
          ${minorTicks.join('')}
          <g font-size="8.5" font-family="sans-serif" font-weight="700" text-anchor="middle"
             style="paint-order:stroke fill" stroke="#fff" stroke-width="3"
             stroke-linejoin="round" fill="#4a4030">
            <text x="100" y="23">60</text>
            <text x="168" y="63">10</text>
            <text x="168" y="143">20</text>
            <text x="100" y="181">30</text>
            <text x="32" y="143">40</text>
            <text x="32" y="63">50</text>
          </g>
          <g id="dial-hand" transform="rotate(${angle.toFixed(1)} 100 100)">
            <polygon points="100,36 97.5,96 100,104 102.5,96" fill="var(--hand-color)"/>
            <circle cx="100" cy="100" r="6" fill="var(--hand-color)"/>
            <circle cx="100" cy="100" r="3.5" fill="var(--hand-dark)"/>
          </g>
        </svg>
        <div class="dial-hover">
          <span id="dial-time-label" class="dial-time-label"${!_state.running ? ' style="cursor:pointer"' : ''}>${formatTime(secsLeft)}</span>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:10px">
        <button id="btn-reset" style="background:var(--ewha-gl);color:var(--ewha-green);border:none;border-radius:14px;height:34px;padding:0 14px;font-size:14px;cursor:pointer;font-weight:700;font-family:inherit">↺</button>
        <button id="btn-startstop" style="background:var(--ewha-green);color:white;border:none;border-radius:14px;height:34px;padding:0 18px;font-size:12px;font-weight:700;cursor:pointer;letter-spacing:0.5px;font-family:inherit">
          ${_state.running ? '⏸ 일시정지' : '▶ 시작'}
        </button>
        <button id="btn-todo" style="background:var(--ewha-gl);color:var(--ewha-green);border:none;border-radius:14px;height:34px;padding:0 12px;cursor:pointer;display:flex;align-items:center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ewha-green)" stroke-width="2" stroke-linecap="round">
            <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
        </button>
      </div>

      <div style="display:flex;gap:6px">${dots}</div>
    </div>
  `;
  bindEvents();
}

// Called every second — only updates hand/wedge/label without rebuilding DOM
function updateDial() {
  const secsLeft = currentSecsLeft();
  const total = totalSecs(_state.phase, _settings);
  const fraction = (total - secsLeft) / total;
  const angle = handAngle(secsLeft, total);

  const handEl = TAB.querySelector('#dial-hand');
  if (handEl) handEl.setAttribute('transform', `rotate(${angle.toFixed(1)} 100 100)`);

  const wedgeEl = TAB.querySelector('#dial-wedge');
  if (wedgeEl) {
    const wedge = bigWedge(fraction);
    if (wedge) {
      wedgeEl.setAttribute('d', wedge);
      wedgeEl.style.display = '';
    } else {
      wedgeEl.style.display = 'none';
    }
  }

  const timeEl = TAB.querySelector('#dial-time-label');
  if (timeEl) timeEl.textContent = formatTime(secsLeft);
}

function showTimeEditor() {
  if (_state.running) return;
  const wrapper = TAB.querySelector('#dial-wrapper');
  if (!wrapper) return;

  // Toggle off if already open
  const existing = wrapper.querySelector('#time-editor');
  if (existing) { existing.remove(); return; }

  const currentMins = Math.ceil(currentSecsLeft() / 60);

  const editor = document.createElement('div');
  editor.id = 'time-editor';
  editor.style.cssText = [
    'position:absolute', 'top:50%', 'left:50%',
    'transform:translate(-50%,-50%)',
    'background:rgba(255,255,255,0.96)',
    'border-radius:10px',
    'padding:6px 14px',
    'display:flex', 'align-items:center', 'gap:4px',
    'box-shadow:0 2px 14px rgba(0,0,0,0.14)',
    'z-index:20',
  ].join(';');
  editor.innerHTML = `
    <input id="min-input" type="number" min="1" max="90" value="${currentMins}"
      style="width:40px;border:none;background:transparent;font-size:22px;font-weight:800;
             color:#3a3020;text-align:center;outline:none;
             font-family:'Segoe UI',sans-serif;
             -moz-appearance:textfield;appearance:textfield"/>
    <span style="font-size:12px;color:#a09880;font-weight:600">분</span>
  `;

  wrapper.appendChild(editor);
  const input = editor.querySelector('#min-input');
  input.focus();
  input.select();

  const confirm = async () => {
    const mins = parseInt(input.value, 10);
    editor.remove();
    if (!isNaN(mins) && mins >= 1 && mins <= 90) {
      _state = { ..._state, secsLeft: mins * 60, endTime: null };
      await saveTimer(_state);
      render();
    }
  };

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); confirm(); }
    if (e.key === 'Escape') { editor.remove(); }
    e.stopPropagation();
  });
  input.addEventListener('blur', () => {
    // Small delay so Enter confirm fires before blur
    setTimeout(() => { if (wrapper.contains(editor)) editor.remove(); }, 120);
  });
  editor.addEventListener('click', e => e.stopPropagation());
}

function bindEvents() {
  TAB.querySelector('#btn-startstop')?.addEventListener('click', async () => {
    if (_state.running) await handlePause(); else await handleStart();
  });
  TAB.querySelector('#btn-reset')?.addEventListener('click', handleReset);
  TAB.querySelector('#btn-todo')?.addEventListener('click', () => switchTab('todo'));
  TAB.querySelectorAll('[data-phase]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const phase = btn.dataset.phase;
      if (phase !== _state.phase) await handlePhaseSwitch(phase);
    });
  });
  // Editable time: click time label when stopped
  TAB.querySelector('#dial-time-label')?.addEventListener('click', e => {
    e.stopPropagation();
    showTimeEditor();
  });
}

async function handleStart() {
  const secsLeft = currentSecsLeft();
  const endTime = Date.now() + secsLeft * 1000;
  _state = { ..._state, running: true, endTime, secsLeft };
  await saveTimer(_state);
  chrome.alarms.create('pomodoro', { when: endTime });
  startInterval();
  render();
}

async function handlePause() {
  const secsLeft = currentSecsLeft();
  _state = { ..._state, running: false, secsLeft, endTime: null };
  await saveTimer(_state);
  chrome.alarms.clearAll();
  stopInterval();
  render();
}

async function handleReset() {
  chrome.alarms.clearAll();
  stopInterval();
  _state = { ..._state, running: false, secsLeft: totalSecs(_state.phase, _settings), endTime: null };
  await saveTimer(_state);
  render();
}

async function handlePhaseSwitch(phase) {
  chrome.alarms.clearAll();
  stopInterval();
  _state = { ..._state, phase, running: false, secsLeft: phaseDuration(phase, _settings), endTime: null };
  await saveTimer(_state);
  render();
}

async function handlePhaseTransition() {
  chrome.alarms.clearAll();
  const wasWork = _state.phase === 'work';
  if (wasWork) {
    await recordPomodoro(_settings.workMin);
    if (_state.activeTaskId) await incrementDone(_state.activeTaskId);
    document.dispatchEvent(new CustomEvent('taskschanged'));
  }
  const next = nextPhase(_state.phase, _state.pomCount, _settings);
  const newPomCount = wasWork ? _state.pomCount + 1 : _state.pomCount;
  const newSecsLeft = phaseDuration(next, _settings);
  const autoStart = next === 'work' ? _settings.autoStartWork : _settings.autoStartBreak;
  const newEndTime = autoStart ? Date.now() + newSecsLeft * 1000 : null;
  _state = { ..._state, phase: next, secsLeft: newSecsLeft, pomCount: newPomCount, running: autoStart, endTime: newEndTime };
  await saveTimer(_state);
  if (autoStart) chrome.alarms.create('pomodoro', { when: newEndTime });
  else stopInterval();
  render();
}

function startInterval() {
  if (_intervalId) return;
  _intervalId = setInterval(async () => {
    if (_state.running && currentSecsLeft() === 0) {
      await handlePhaseTransition();
    } else {
      updateDial(); // partial update — no DOM rebuild, hover state preserved
    }
  }, 1000);
}

function stopInterval() {
  if (_intervalId) { clearInterval(_intervalId); _intervalId = null; }
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(t => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.35, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.28);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.28);
    });
  } catch (e) {}
}

function showAlarmOverlay(wasWork, next) {
  if (document.getElementById('alarm-overlay')) return;
  if (_settings?.sound) playBeep();

  const bgColor = wasWork ? 'var(--ewha-coral)' : 'var(--ewha-green)';
  const emoji = wasWork ? '🍅' : '☕';
  const msg = wasWork
    ? (next === 'long' ? '긴 휴식 시간이에요' : '짧은 휴식 시간이에요')
    : '집중 시간이에요';

  const overlay = document.createElement('div');
  overlay.id = 'alarm-overlay';
  overlay.style.cssText = [
    'position:absolute', 'top:0', 'left:0', 'width:240px', 'height:400px',
    `background:${bgColor}`,
    'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
    'gap:14px', 'z-index:100', 'pointer-events:none',
    'animation:alarmFlash 0.4s ease-in-out 7 forwards',
  ].join(';');
  overlay.innerHTML = `
    <div style="font-size:64px">${emoji}</div>
    <div style="font-size:16px;font-weight:800;color:white;letter-spacing:0.5px;opacity:0.92">${msg}</div>
  `;
  document.body.appendChild(overlay);

  // Auto-dismiss after flash (0.4s × 7 = 2.8s)
  setTimeout(() => overlay.remove(), 2900);
}

async function checkPendingAlert() {
  const pending = await getStorage('pendingAlert');
  if (!pending) return;
  await setStorage('pendingAlert', null);
  showAlarmOverlay(pending.wasWork, pending.next);
}

async function init() {
  _settings = await loadSettings();
  _state = await loadTimer(_settings);
  if (!('endTime' in _state)) _state = { ..._state, endTime: null };

  if (_state.running && _state.endTime) {
    const remaining = Math.max(0, Math.ceil((_state.endTime - Date.now()) / 1000));
    if (remaining === 0) {
      const stored = await getStorage('timer');
      if (stored) _state = stored;
    } else {
      _state = { ..._state, secsLeft: remaining };
    }
  }

  if (_state.running) startInterval();
  render();
  await checkPendingAlert();

  document.addEventListener('tabchange', async e => {
    if (e.detail.tab !== 'timer') return;
    _settings = await loadSettings();
    const stored = await getStorage('timer');
    if (stored) _state = stored;
    if (_state.running && _state.endTime) {
      const remaining = Math.max(0, Math.ceil((_state.endTime - Date.now()) / 1000));
      _state = { ..._state, secsLeft: remaining };
    }
    if (_state.running && !_intervalId) startInterval();
    render();
    await checkPendingAlert();
  });
}

document.addEventListener('DOMContentLoaded', init);
