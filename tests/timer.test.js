// Setup chrome mock BEFORE requiring the module
global.chrome = {
  runtime: { lastError: null },
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn((obj, cb) => cb()),
    }
  }
};

// Mock storage helper functions
global.getStorage = jest.fn(async (key) => {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve(result ? result[key] : null);
    });
  });
});

global.setStorage = jest.fn(async (key, value) => {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, () => {
      resolve();
    });
  });
});

const {
  defaultTimerState,
  loadTimer,
  saveTimer,
  phaseDuration,
  nextPhase,
  tick,
  startTimer,
  pauseTimer,
  resetTimer,
} = require('../js/timer.js');

// Test settings
const S = {
  workMin: 25,
  shortMin: 5,
  longMin: 15,
  longAfter: 4,
  autoStartBreak: false,
  autoStartWork: false,
};

describe('Timer Logic', () => {
  // Test 1: defaultTimerState() returns work phase with correct secsLeft
  test('defaultTimerState() returns work phase with correct secsLeft', () => {
    const state = defaultTimerState(S);
    expect(state.phase).toBe('work');
    expect(state.secsLeft).toBe(1500); // 25 * 60
    expect(state.running).toBe(false);
    expect(state.pomCount).toBe(0);
    expect(state.activeTaskId).toBe(null);
  });

  // Test 2: phaseDuration() returns correct seconds for each phase
  test('phaseDuration() returns correct seconds for each phase', () => {
    expect(phaseDuration('work', S)).toBe(1500); // 25 * 60
    expect(phaseDuration('short', S)).toBe(300); // 5 * 60
    expect(phaseDuration('long', S)).toBe(900); // 15 * 60
  });

  // Test 3: nextPhase() returns short after work (pomCount not multiple of longAfter)
  test('nextPhase() returns short after work (pomCount not multiple of longAfter)', () => {
    const result = nextPhase('work', 0, S);
    expect(result).toBe('short');
  });

  // Test 4: nextPhase() returns long after longAfter pomodoros
  test('nextPhase() returns long after longAfter pomodoros', () => {
    // pomCount 3 -> newCount 4 -> 4 % 4 === 0 -> long
    const result = nextPhase('work', 3, S);
    expect(result).toBe('long');
  });

  // Test 5: nextPhase() returns work after break
  test('nextPhase() returns work after break', () => {
    const result = nextPhase('short', 0, S);
    expect(result).toBe('work');
  });

  // Test 6: tick() decrements secsLeft by 1 when > 0
  test('tick() decrements secsLeft by 1 when > 0', () => {
    const state = {
      phase: 'work',
      secsLeft: 100,
      pomCount: 0,
      running: true,
      activeTaskId: null,
    };
    const newState = tick(state, S);
    expect(newState.secsLeft).toBe(99);
    expect(newState.phase).toBe('work');
    expect(newState.pomCount).toBe(0);
  });

  // Test 7: tick() transitions phase when secsLeft === 0
  test('tick() transitions phase when secsLeft === 0', () => {
    const state = {
      phase: 'work',
      secsLeft: 0,
      pomCount: 0,
      running: true,
      activeTaskId: null,
    };
    const newState = tick(state, S);
    expect(newState.phase).toBe('short');
    expect(newState.secsLeft).toBe(300); // short phase duration
    expect(newState.pomCount).toBe(1); // incremented from work completion
    expect(newState.running).toBe(false); // autoStartBreak is false
  });

  // Test 8: startTimer() sets running: true
  test('startTimer() sets running: true', () => {
    const state = {
      phase: 'work',
      secsLeft: 100,
      pomCount: 0,
      running: false,
      activeTaskId: null,
    };
    const newState = startTimer(state);
    expect(newState.running).toBe(true);
    expect(newState.secsLeft).toBe(100); // unchanged
  });

  // Test 9: pauseTimer() sets running: false
  test('pauseTimer() sets running: false', () => {
    const state = {
      phase: 'work',
      secsLeft: 100,
      pomCount: 0,
      running: true,
      activeTaskId: null,
    };
    const newState = pauseTimer(state);
    expect(newState.running).toBe(false);
    expect(newState.secsLeft).toBe(100); // unchanged
  });

  // Test 10: resetTimer() resets secsLeft without changing phase
  test('resetTimer() resets secsLeft without changing phase', () => {
    const state = {
      phase: 'work',
      secsLeft: 50,
      pomCount: 5,
      running: true,
      activeTaskId: null,
    };
    const newState = resetTimer(state, S);
    expect(newState.secsLeft).toBe(1500); // reset to work duration
    expect(newState.phase).toBe('work'); // unchanged
    expect(newState.pomCount).toBe(5); // unchanged
    expect(newState.running).toBe(false); // set to false
  });
});
