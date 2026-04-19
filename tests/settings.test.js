// Mock chrome.storage.local BEFORE requiring settings
global.chrome = {
  runtime: { lastError: null },
  storage: {
    local: {
      get: jest.fn((keys, cb) => cb({})),
      set: jest.fn((obj, cb) => cb()),
    }
  }
};

const { DEFAULTS, loadSettings, saveSettings } = require('../js/settings.js');

beforeEach(() => {
  jest.clearAllMocks();
  chrome.runtime.lastError = null;
  chrome.storage.local.get.mockImplementation((keys, cb) => cb({}));
  chrome.storage.local.set.mockImplementation((obj, cb) => cb());
});

test('loadSettings() returns all defaults when storage is empty', async () => {
  chrome.storage.local.get.mockImplementation((keys, cb) => cb({}));
  const result = await loadSettings();
  expect(result).toEqual(DEFAULTS);
});

test('loadSettings() uses saved value when present', async () => {
  chrome.storage.local.get.mockImplementation((keys, cb) => cb({ workMin: 30 }));
  const result = await loadSettings();
  expect(result.workMin).toBe(30);
  expect(result.shortMin).toBe(DEFAULTS.shortMin);
  expect(result.longMin).toBe(DEFAULTS.longMin);
  expect(result.longAfter).toBe(DEFAULTS.longAfter);
  expect(result.autoStartBreak).toBe(DEFAULTS.autoStartBreak);
  expect(result.autoStartWork).toBe(DEFAULTS.autoStartWork);
  expect(result.sound).toBe(DEFAULTS.sound);
  expect(result.dailyGoal).toBe(DEFAULTS.dailyGoal);
});

test('saveSettings(partial) calls setStorageMulti with given object', async () => {
  await saveSettings({ workMin: 30, sound: false });
  expect(chrome.storage.local.set).toHaveBeenCalledWith({ workMin: 30, sound: false }, expect.any(Function));
});
