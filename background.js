// background.js — Service worker: handles timer alarm when popup is closed

const DEFAULTS = {
  workMin: 25, shortMin: 5, longMin: 15, longAfter: 4,
  autoStartWork: false, autoStartBreak: false,
};

function phaseDuration(phase, s) {
  if (phase === 'work') return s.workMin * 60;
  if (phase === 'short') return s.shortMin * 60;
  return s.longMin * 60;
}

function nextPhase(phase, pomCount, s) {
  if (phase !== 'work') return 'work';
  return (pomCount + 1) % s.longAfter === 0 ? 'long' : 'short';
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'pomodoro') return;

  const data = await chrome.storage.local.get(null);
  const state = data.timer;
  if (!state?.running || !state?.endTime) return;

  // Skip if endTime doesn't match this alarm (popup already handled transition)
  if (Math.abs(state.endTime - alarm.scheduledTime) > 5000) return;

  const s = {
    workMin:        data.workMin        ?? DEFAULTS.workMin,
    shortMin:       data.shortMin       ?? DEFAULTS.shortMin,
    longMin:        data.longMin        ?? DEFAULTS.longMin,
    longAfter:      data.longAfter      ?? DEFAULTS.longAfter,
    autoStartWork:  data.autoStartWork  ?? DEFAULTS.autoStartWork,
    autoStartBreak: data.autoStartBreak ?? DEFAULTS.autoStartBreak,
  };

  const wasWork = state.phase === 'work';
  const next = nextPhase(state.phase, state.pomCount, s);
  const newPomCount = wasWork ? state.pomCount + 1 : state.pomCount;
  const newSecsLeft = phaseDuration(next, s);
  const autoStart = next === 'work' ? s.autoStartWork : s.autoStartBreak;
  const newEndTime = autoStart ? Date.now() + newSecsLeft * 1000 : null;

  if (wasWork) {
    const log = data.statsLog || {};
    const key = new Date().toISOString().slice(0, 10);
    if (!log[key]) log[key] = { poms: 0, mins: 0 };
    log[key].poms += 1;
    log[key].mins += s.workMin;
    await chrome.storage.local.set({ statsLog: log });

    if (state.activeTaskId) {
      const tasks = data.tasks || [];
      const task = tasks.find(t => t.id === state.activeTaskId);
      if (task) {
        task.done += 1;
        await chrome.storage.local.set({ tasks });
      }
    }
  }

  const newState = {
    ...state,
    phase: next,
    secsLeft: newSecsLeft,
    pomCount: newPomCount,
    running: autoStart,
    endTime: newEndTime,
  };
  await chrome.storage.local.set({
    timer: newState,
    pendingAlert: { wasWork, next },
  });

  if (autoStart) chrome.alarms.create('pomodoro', { when: newEndTime });

  // Try to open popup immediately (works Chrome 127+)
  chrome.action.openPopup().catch(() => {});

  chrome.notifications.create('timer-done', {
    type: 'basic',
    iconUrl: 'icons/icon48.png',
    title: wasWork ? '🍅 집중 완료!' : '☕ 휴식 완료!',
    message: wasWork
      ? (next === 'long' ? '긴 휴식 시간이에요' : '짧은 휴식 시간이에요')
      : '집중 시간이에요',
  });
});

// Clicking the system notification also opens the popup
chrome.notifications.onClicked.addListener((id) => {
  if (id !== 'timer-done') return;
  chrome.action.openPopup().catch(() => {});
});
