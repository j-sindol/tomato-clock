// Timer state machine logic for Tomato Clock
// Storage key: 'timer'
// State shape: { phase, secsLeft, pomCount, running, activeTaskId }

import { getStorage, setStorage } from './storage.js';

// Returns the default timer state given settings
export function defaultTimerState(settings) {
  return {
    phase: 'work',
    secsLeft: settings.workMin * 60,
    pomCount: 0,
    running: false,
    activeTaskId: null,
    endTime: null,
  };
}

// Load timer state from storage; if not found, return default state based on settings
export async function loadTimer(settings) {
  const saved = await getStorage('timer');
  return saved || defaultTimerState(settings);
}

// Save timer state to storage
export async function saveTimer(state) {
  await setStorage('timer', state);
}

// Returns the duration in seconds for a given phase based on settings
export function phaseDuration(phase, settings) {
  if (phase === 'work') return settings.workMin * 60;
  if (phase === 'short') return settings.shortMin * 60;
  if (phase === 'long') return settings.longMin * 60;
  return settings.workMin * 60;
}

// Determine the next phase after a work phase completes
// After every longAfter pomodoros, next is 'long', otherwise 'short'
export function nextPhase(currentPhase, pomCount, settings) {
  if (currentPhase !== 'work') return 'work';
  const newCount = pomCount + 1;
  return (newCount % settings.longAfter === 0) ? 'long' : 'short';
}

// Called when the timer ticks (1 second passes). Returns new state.
// If secsLeft > 0: decrement and return
// If secsLeft === 0: transition to next phase, reset secsLeft, set running based on autoStart settings
export function tick(state, settings) {
  if (state.secsLeft > 0) {
    return { ...state, secsLeft: state.secsLeft - 1 };
  }
  // Phase transition
  const next = nextPhase(state.phase, state.pomCount, settings);
  const newPomCount = state.phase === 'work' ? state.pomCount + 1 : state.pomCount;
  const autoStart = next === 'work' ? settings.autoStartWork : settings.autoStartBreak;
  return {
    ...state,
    phase: next,
    secsLeft: phaseDuration(next, settings),
    pomCount: newPomCount,
    running: autoStart,
  };
}

// Start the timer (set running: true)
export function startTimer(state) {
  return { ...state, running: true };
}

// Pause the timer (set running: false)
export function pauseTimer(state) {
  return { ...state, running: false };
}

// Reset the timer to the start of the current phase
export function resetTimer(state, settings) {
  return { ...state, secsLeft: phaseDuration(state.phase, settings), running: false };
}

// Dual export: CJS for Jest, browser global otherwise
const _exports = {
  defaultTimerState,
  loadTimer,
  saveTimer,
  phaseDuration,
  nextPhase,
  tick,
  startTimer,
  pauseTimer,
  resetTimer,
};

if (typeof module !== 'undefined') {
  module.exports = _exports;
} else {
  Object.assign(window, _exports);
}
