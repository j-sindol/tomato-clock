// js/settings.js

const { getStorageMulti, setStorageMulti } = require('./storage.js');

const DEFAULTS = {
  workMin: 25,
  shortMin: 5,
  longMin: 15,
  longAfter: 4,        // pomodoros before long break
  autoStartBreak: false,
  autoStartWork: false,
  sound: true,
  dailyGoal: 8,
};

async function loadSettings() {
  const saved = await getStorageMulti(Object.keys(DEFAULTS));
  const result = {};
  for (const key of Object.keys(DEFAULTS)) {
    result[key] = (saved[key] !== undefined) ? saved[key] : DEFAULTS[key];
  }
  return result;
}

async function saveSettings(partial) {
  await setStorageMulti(partial);
}

// Dual export: CJS for Jest, browser global otherwise
const _exports = { DEFAULTS, loadSettings, saveSettings };
if (typeof module !== 'undefined') {
  module.exports = _exports;
} else {
  Object.assign(window, _exports);
}
