// js/settings.js

import { getStorageMulti, setStorageMulti } from './storage.js';

export const DEFAULTS = {
  workMin: 25,
  shortMin: 5,
  longMin: 15,
  longAfter: 4,        // pomodoros before long break
  autoStartBreak: false,
  autoStartWork: false,
  sound: true,
  dailyGoal: 8,
};

export async function loadSettings() {
  const saved = await getStorageMulti(Object.keys(DEFAULTS));
  const result = {};
  for (const key of Object.keys(DEFAULTS)) {
    result[key] = (saved[key] !== undefined) ? saved[key] : DEFAULTS[key];
  }
  return result;
}

export async function saveSettings(partial) {
  await setStorageMulti(partial);
}
