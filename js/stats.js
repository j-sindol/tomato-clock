// js/stats.js

import { getStorage, setStorage } from './storage.js';

// Returns today's date string in 'YYYY-MM-DD' format
export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

// Load full stats log from storage; returns {} if not found
export async function loadStatsLog() {
  const log = await getStorage('statsLog');
  return log || {};
}

// Save full stats log to storage
export async function saveStatsLog(log) {
  await setStorage('statsLog', log);
}

// Record a completed pomodoro: increments today's poms by 1, adds workMin to mins
export async function recordPomodoro(workMin) {
  const log = await loadStatsLog();
  const key = todayKey();
  if (!log[key]) log[key] = { poms: 0, mins: 0 };
  log[key].poms += 1;
  log[key].mins += workMin;
  await saveStatsLog(log);
  return log;
}

// Get today's stats; returns { poms: 0, mins: 0 } if no entry exists
export async function todayStats() {
  const log = await loadStatsLog();
  return log[todayKey()] || { poms: 0, mins: 0 };
}

// Get stats for the last N days (including today), sorted oldest first.
// Returns array of { date: 'YYYY-MM-DD', poms: Number, mins: Number }
// Days with no data are included with poms:0, mins:0
export function lastNDays(log, n) {
  const result = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, ...(log[key] || { poms: 0, mins: 0 }) });
  }
  return result;
}

// Dual export: CJS for Jest, browser global otherwise
const _exports = { todayKey, loadStatsLog, saveStatsLog, recordPomodoro, todayStats, lastNDays };
if (typeof module !== 'undefined') {
  module.exports = _exports;
} else {
  Object.assign(window, _exports);
}
