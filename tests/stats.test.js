// Mock chrome API before requiring the module
global.chrome = {
  runtime: { lastError: null },
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn((obj, cb) => cb()),
    }
  }
};

const { todayKey, loadStatsLog, saveStatsLog, recordPomodoro, todayStats, lastNDays } = require('../js/stats.js');

// Helper to set up chrome.storage.local.get mock to return a value for a key
function mockGetStorageValue(value) {
  chrome.storage.local.get.mockImplementation((keys, cb) => {
    const key = Array.isArray(keys) ? keys[0] : keys;
    cb(value !== undefined ? { [key]: value } : {});
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  chrome.runtime.lastError = null;
  chrome.storage.local.set.mockImplementation((obj, cb) => cb());
  // Default: storage returns nothing
  mockGetStorageValue(undefined);
});

describe('Stats Logic', () => {
  test('todayKey() returns a string matching YYYY-MM-DD format', () => {
    const key = todayKey();
    expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('loadStatsLog() returns {} when storage is empty', async () => {
    mockGetStorageValue(undefined);
    const log = await loadStatsLog();
    expect(log).toEqual({});
  });

  test('recordPomodoro(25) increments poms by 1 and adds 25 to mins for today', async () => {
    mockGetStorageValue(undefined);
    const result = await recordPomodoro(25);
    const key = todayKey();
    expect(result[key]).toEqual({ poms: 1, mins: 25 });
    expect(chrome.storage.local.set).toHaveBeenCalledWith(
      { statsLog: result },
      expect.any(Function)
    );
  });

  test('recordPomodoro(25) called twice accumulates to poms:2, mins:50', async () => {
    const key = todayKey();
    // First call - empty storage
    mockGetStorageValue(undefined);
    const result1 = await recordPomodoro(25);
    expect(result1[key]).toEqual({ poms: 1, mins: 25 });

    // Second call - storage returns previous state
    mockGetStorageValue(result1);
    const result2 = await recordPomodoro(25);
    expect(result2[key]).toEqual({ poms: 2, mins: 50 });
  });

  test('todayStats() returns {poms:0, mins:0} when no entry for today', async () => {
    mockGetStorageValue(undefined);
    const stats = await todayStats();
    expect(stats).toEqual({ poms: 0, mins: 0 });
  });

  test('lastNDays(log, 3) returns array of 3 items sorted oldest first', () => {
    const log = { [todayKey()]: { poms: 5, mins: 100 } };
    const result = lastNDays(log, 3);
    expect(result).toHaveLength(3);
    expect(result[2].date).toBe(todayKey());
    expect(result[2]).toEqual({ date: todayKey(), poms: 5, mins: 100 });
    expect(result[0].poms).toBe(0);
    expect(result[1].poms).toBe(0);
  });
});
