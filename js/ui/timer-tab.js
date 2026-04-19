import '../storage.js';
import { loadSettings } from '../settings.js';
import { loadTimer, saveTimer, startTimer, pauseTimer, resetTimer, tick, phaseDuration } from '../timer.js';
import { loadTasks, incrementDone } from '../tasks.js';
import { recordPomodoro } from '../stats.js';
import { wedgePath, handAngle, formatTime } from '../dial.js';
import { switchTab } from './nav.js';

const TAB = document.getElementById('tab-timer');

let _state = null;
let _settings = null;
let _intervalId = null;

const PHASE_LABEL = { work: '집중', short: '짧은 휴식', long: '긴 휴식' };

function totalSecs(phase, settings) {
  if (phase === 'work') return settings.workMin * 60;
  if (phase === 'short') return settings.shortMin * 60;
  return settings.longMin * 60;
}

function render() {
  if (!_state || !_settings) return;
  const total = totalSecs(_state.phase, _settings);
  const fraction = (total - _state.secsLeft) / total;
  const angle = handAngle(_state.secsLeft, total);
  const timeStr = formatTime(_state.secsLeft);
  const activeTask = null; // will be loaded async — use placeholder for now

  // Build major tick lines
  const majorTicks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 - 90) * Math.PI / 180;
    const x1 = 60 + 49 * Math.cos(a), y1 = 60 + 49 * Math.sin(a);
    const x2 = 60 + 54 * Math.cos(a), y2 = 60 + 54 * Math.sin(a);
    return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#b8b2a8" stroke-width="1.5"/>`;
  }).join('');

  // Build minor tick lines
  const minorTicks = Array.from({ length: 60 }, (_, i) => {
    if (i % 5 === 0) return ''; // skip major tick positions
    const a = (i * 6 - 90) * Math.PI / 180;
    const x1 = 60 + 51 * Math.cos(a), y1 = 60 + 51 * Math.sin(a);
    const x2 = 60 + 54 * Math.cos(a), y2 = 60 + 54 * Math.sin(a);
    return `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#ccc8be" stroke-width="0.8"/>`;
  }).join('');

  TAB.innerHTML = `
    <div class="topbar" style="justify-content:flex-start">
      <span class="ttl"><span class="t">TOMATO</span> <span class="c">CLOCK</span></span>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;padding:8px 0 12px;flex:1">
      <div style="font-size:10px;color:#a09880;margin-bottom:6px">${PHASE_LABEL[_state.phase]}</div>
      <div class="dial-wrapper">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="#e8e3db"/>
          <path d="${wedgePath(fraction)}" fill="var(--ewha-coral)" opacity="0.45"/>
          ${minorTicks}
          ${majorTicks}
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--navb)" stroke-width="1.5"/>
          <polygon points="60,12 57,60 60,64 63,60"
            fill="var(--hand-color)" stroke="var(--hand-dark)" stroke-width="0.5"
            transform="rotate(${angle.toFixed(1)}, 60, 60)"/>
          <circle cx="60" cy="60" r="3.5" fill="var(--ewha-green)"/>
        </svg>
        <div class="dial-hover">
          <span class="dial-time-label">${timeStr}</span>
        </div>
      </div>
      <div style="margin-top:8px;font-size:10px;color:#8a8070">
        🍅 × ${_state.pomCount} ${_settings.dailyGoal ? `/ ${_settings.dailyGoal}` : ''}
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;align-items:center">
        <button id="btn-reset" style="height:20px;border-radius:9px;border:none;cursor:pointer;font-family:inherit;padding:0 9px;font-size:12px;background:var(--nav);color:#3a3020">↺</button>
        <button id="btn-startstop" style="height:20px;border-radius:9px;border:none;cursor:pointer;font-family:inherit;padding:0 12px;font-size:10px;background:var(--ewha-green);color:#fff">
          ${_state.running ? '⏸ 일시정지' : '▶ 시작'}
        </button>
        <button id="btn-todo" style="height:20px;border-radius:9px;border:none;cursor:pointer;font-family:inherit;padding:0 8px;background:var(--ewha-gl);color:var(--ewha-green)">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
      </div>
    </div>
  `;
  bindTimerEvents();
}

function bindTimerEvents() {
  TAB.querySelector('#btn-startstop')?.addEventListener('click', async () => {
    if (_state.running) {
      _state = pauseTimer(_state);
      stopInterval();
    } else {
      _state = startTimer(_state);
      startInterval();
    }
    await saveTimer(_state);
    render();
  });

  TAB.querySelector('#btn-reset')?.addEventListener('click', async () => {
    _state = resetTimer(_state, _settings);
    stopInterval();
    await saveTimer(_state);
    render();
  });

  TAB.querySelector('#btn-todo')?.addEventListener('click', () => {
    switchTab('todo');
  });
}

function startInterval() {
  if (_intervalId) return;
  _intervalId = setInterval(async () => {
    const prevPhase = _state.phase;
    _state = tick(_state, _settings);
    // If phase changed, it means a pomodoro (or break) just ended
    if (_state.phase !== prevPhase) {
      if (prevPhase === 'work') {
        // Work phase completed — record stats and increment active task
        await recordPomodoro(_settings.workMin);
        if (_state.activeTaskId) {
          await incrementDone(_state.activeTaskId);
        }
      }
      if (!_state.running) stopInterval();
    }
    await saveTimer(_state);
    render();
  }, 1000);
}

function stopInterval() {
  if (_intervalId) {
    clearInterval(_intervalId);
    _intervalId = null;
  }
}

async function init() {
  _settings = await loadSettings();
  _state = await loadTimer(_settings);
  if (_state.running) startInterval();
  render();

  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'timer') {
      _settings = await loadSettings();
      _state = await loadTimer(_settings);
      render();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
