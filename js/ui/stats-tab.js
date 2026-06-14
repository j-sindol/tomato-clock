import '../storage.js';
import { loadStatsLog, lastNDays } from '../stats.js';
import { loadTasks } from '../tasks.js';
import { getStorage } from '../storage.js';

const TAB = document.getElementById('tab-stats');

let _activeSeg = 'weekly';
let _calYear = new Date().getFullYear();
let _calMonth = new Date().getMonth();
let _calSelected = null;

function fmtMins(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

async function render() {
  const [log, timerState, tasks] = await Promise.all([
    loadStatsLog(),
    getStorage('timer'),
    loadTasks(),
  ]);

  const days = lastNDays(log, 7);
  const todayData = days[days.length - 1];
  const todayPoms = timerState?.pomCount ?? todayData.poms;
  const todayMins = todayData.mins;

  const now = new Date();
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const todayLabel = `${now.getMonth() + 1}/${now.getDate()} (${DOW[now.getDay()]})`;

  const completedTasks = (tasks || []).filter(t => t.completed);
  const weekTotal = days.reduce((s, d) => s + d.poms, 0);
  const weekMins = days.reduce((s, d) => s + d.mins, 0);
  const maxPoms = Math.max(...days.map(d => d.poms), 1);

  const yMax = Math.max(maxPoms, 2);
  const yMid = Math.floor(yMax / 2);
  const BAR_MAX = 50;

  const barsHtml = days.map((d, i) => {
    const isToday = i === 6;
    const h = d.poms > 0 ? Math.max(4, Math.round((d.poms / yMax) * BAR_MAX)) : 0;
    const ring = isToday ? ';box-shadow:0 0 0 2px var(--ewha-cl)' : '';
    const barBg = d.poms > 0 ? 'var(--ewha-coral)' : '#e8e4dc';
    return `<div style="flex:1;display:flex;justify-content:center;align-items:flex-end;height:${BAR_MAX}px">
      <div style="width:12px;background:${barBg};border-radius:3px 3px 0 0;height:${h}px${ring}"></div>
    </div>`;
  }).join('');

  const dayLabels = days.map((d, i) => {
    const isToday = i === 6;
    const dow = new Date(d.date + 'T12:00:00').getDay();
    const isWeekend = dow === 0 || dow === 6;
    const color = isToday ? 'var(--ewha-coral)' : isWeekend ? '#c0bbb4' : '#a09880';
    const weight = isToday ? 700 : 400;
    return `<span style="font-size:7.5px;color:${color};font-weight:${weight};flex:1;text-align:center">${DOW[dow]}</span>`;
  }).join('');

  const completedCount = completedTasks.length;
  const completedMid = Math.floor(completedCount / 2);

  const completedListHtml = completedCount === 0
    ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:8px 0">완료한 할일이 없어요</div>'
    : completedTasks.map(t => `
        <div style="display:flex;align-items:center;gap:7px;background:#fff;border-radius:8px;padding:6px 10px">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ewha-green)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <span style="font-size:10px;color:#5a5040;flex:1">${t.name}</span>
          <span style="font-size:9px;color:#c0bbb4">🍅 ${t.est}</span>
        </div>`).join('');

  const segBtnsHtml = [
    { id: 'weekly', label: '주간' },
    { id: 'calendar', label: '캘린더' },
  ].map(s =>
    `<button class="seg-btn${_activeSeg === s.id ? ' active' : ''}" data-seg="${s.id}">${s.label}</button>`
  ).join('');

  const weeklyContent = `
    <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin-bottom:3px">오늘 · ${todayLabel}</div>
    <div style="display:flex;align-items:center;padding:3px 2px 12px">
      <div style="display:flex;align-items:baseline;gap:4px">
        <span style="font-size:9px;color:#a09880">집중 시간</span>
        <span style="font-size:17px;font-weight:800;color:var(--ewha-green)">${fmtMins(todayMins)}</span>
      </div>
      <div style="width:1px;height:18px;background:#dedad2;margin:0 10px"></div>
      <div style="display:flex;align-items:baseline;gap:4px">
        <span style="font-size:9px;color:#a09880">완료</span>
        <span style="font-size:17px;font-weight:800;color:var(--ewha-green)">${todayPoms}</span>
      </div>
    </div>
    <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin-bottom:5px">이번 주 통계</div>
    <div style="background:#fff;border-radius:12px;padding:8px 10px">
      <div style="display:flex;gap:10px;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:3px">
          <div style="width:9px;height:7px;background:var(--ewha-coral);border-radius:2px"></div>
          <span style="font-size:8px;color:#a09880">🍅</span>
        </div>
        <div style="display:flex;align-items:center;gap:3px">
          <div style="width:9px;height:2px;background:var(--ewha-green);border-radius:1px"></div>
          <span style="font-size:8px;color:#a09880">완료 할일</span>
        </div>
      </div>
      <div style="display:flex;align-items:stretch">
        <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;padding-right:3px;flex-shrink:0;height:64px;padding-bottom:14px">
          <span style="font-size:7px;color:#c0bbb4">${yMax}</span>
          <span style="font-size:7px;color:#c0bbb4">${yMid}</span>
          <span style="font-size:7px;color:#c0bbb4">0</span>
        </div>
        <div style="flex:1;position:relative">
          <div style="position:absolute;top:0;left:0;right:0;height:1px;background:#f0ede6"></div>
          <div style="position:absolute;top:50%;left:0;right:0;height:1px;background:#f0ede6"></div>
          <div style="display:flex;justify-content:space-around;align-items:flex-end;height:50px;padding:0 2px;position:relative;z-index:1">
            ${barsHtml}
          </div>
          <div style="display:flex;justify-content:space-around;padding:3px 2px 0">${dayLabels}</div>
        </div>
        <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;padding-left:3px;flex-shrink:0;height:64px;padding-bottom:14px">
          <span style="font-size:7px;color:var(--ewha-green);opacity:0.7">${completedCount}</span>
          <span style="font-size:7px;color:var(--ewha-green);opacity:0.7">${completedMid}</span>
          <span style="font-size:7px;color:var(--ewha-green);opacity:0.7">0</span>
        </div>
      </div>
      <div style="border-top:1px solid #f0ede6;margin-top:7px;padding-top:7px;display:flex;align-items:center;justify-content:center;gap:6px">
        <span style="font-size:12px;line-height:1">🍅</span>
        <span style="font-size:10.5px;font-weight:600;color:#5a5040">${weekTotal}</span>
        <span style="font-size:9px;color:#c0bbb4">·</span>
        <span style="font-size:10.5px;font-weight:600;color:#5a5040">${fmtMins(weekMins)}</span>
        <span style="font-size:9px;color:#c0bbb4">·</span>
        <span style="font-size:10.5px;font-weight:600;color:#5a5040">${completedCount} tasks</span>
      </div>
    </div>
    <div style="margin-top:8px">
      <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin-bottom:5px">이번주 완료한 할일</div>
      <div style="display:flex;flex-direction:column;gap:3px">${completedListHtml}</div>
    </div>
  `;

  const calContent = buildCalendar(log, completedTasks);

  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl" style="font-size:12px"><span class="t">TOMATO</span><span class="c"> CLOCK</span></span>
      <span class="today-badge">오늘 🍅 × ${todayPoms}</span>
    </div>
    <div class="seg-ctrl" style="margin:0 12px 6px">${segBtnsHtml}</div>
    <div style="flex:1;overflow-y:auto;min-height:0;padding:4px 12px 8px">
      ${_activeSeg === 'weekly' ? weeklyContent : calContent}
    </div>
  `;

  bindEvents(log, completedTasks);
}

function buildCalendar(log, completedTasks) {
  const year = _calYear;
  const month = _calMonth;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDow = new Date(year, month, 1).getDay();
  const todayKey = new Date().toISOString().slice(0, 10);
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const DOW_COLORS = ['#c0bbb4', '#a09880', '#a09880', '#a09880', '#a09880', '#a09880', '#c0bbb4'];

  const monthPoms = Array.from({ length: daysInMonth }, (_, i) => {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return log[key]?.poms || 0;
  });
  const monthMax = Math.max(...monthPoms, 1);

  const headers = DOW.map((l, i) =>
    `<span style="font-size:7.5px;color:${DOW_COLORS[i]};text-align:center">${l}</span>`
  ).join('');

  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push('<div></div>');
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const poms = log[key]?.poms || 0;
    const isToday = key === todayKey;
    const isSelected = key === _calSelected;
    const dow = new Date(key + 'T12:00:00').getDay();
    const numColor = dow === 0 || dow === 6 ? '#c0bbb4' : '#3a3020';

    if (isToday) {
      cells.push(`<div data-cal-date="${key}" style="height:26px;background:var(--ewha-coral);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer"><span style="font-size:9px;color:white;font-weight:700">${d}</span></div>`);
    } else if (isSelected) {
      cells.push(`<div data-cal-date="${key}" style="height:26px;background:var(--ewha-green);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer"><span style="font-size:9px;color:white;font-weight:700">${d}</span></div>`);
    } else {
      const dotW = poms > 0 ? Math.max(3, Math.round((poms / monthMax) * 10)) : 0;
      const dot = dotW > 0 ? `<div style="width:${dotW}px;height:3px;border-radius:2px;background:var(--ewha-coral);opacity:0.7"></div>` : '';
      cells.push(`<div data-cal-date="${key}" style="height:26px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer"><span style="font-size:9px;color:${numColor}">${d}</span>${dot}</div>`);
    }
  }

  const selectedDetail = _calSelected ? (() => {
    const d = new Date(_calSelected + 'T12:00:00');
    const label = `${d.getMonth() + 1}/${d.getDate()} (${DOW[d.getDay()]})`;
    const entry = log[_calSelected];
    const isToday = _calSelected === todayKey;

    const poms = entry?.poms ?? 0;
    const mins = entry?.mins ?? 0;

    if (poms === 0 && mins === 0 && !isToday) {
      return `
        <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin:8px 0 4px">${label}</div>
        <div style="text-align:center;font-size:11px;color:#c0bbb4;padding:8px 0">기록 없어요</div>
      `;
    }

    const taskListHtml = isToday && completedTasks.length > 0
      ? completedTasks.map(t => `
          <div style="display:flex;align-items:center;gap:7px;background:#fff;border-radius:8px;padding:5px 10px">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--ewha-green)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            <span style="font-size:10px;color:#5a5040;flex:1">${t.name}</span>
            <span style="font-size:9px;color:#c0bbb4">🍅 ${t.est}</span>
          </div>`).join('')
      : '';

    return `
      <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin:8px 0 4px">${label}</div>
      <div style="display:flex;align-items:center;padding:3px 2px ${taskListHtml ? '8px' : '2px'};gap:0">
        <div style="display:flex;align-items:baseline;gap:4px">
          <span style="font-size:9px;color:#a09880">집중 시간</span>
          <span style="font-size:16px;font-weight:800;color:var(--ewha-green)">${fmtMins(mins)}</span>
        </div>
        <div style="width:1px;height:16px;background:#dedad2;margin:0 10px"></div>
        <div style="display:flex;align-items:baseline;gap:4px">
          <span style="font-size:9px;color:#a09880">완료</span>
          <span style="font-size:16px;font-weight:800;color:var(--ewha-green)">${poms}</span>
        </div>
      </div>
      ${taskListHtml ? `
        <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin-bottom:5px">완료한 할일</div>
        <div style="display:flex;flex-direction:column;gap:3px">${taskListHtml}</div>
      ` : ''}
    `;
  })() : '';

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px">
      <span style="font-size:11px;font-weight:700;color:#3a3020">${year}년 ${month + 1}월</span>
      <div style="display:flex;gap:6px">
        <button id="cal-prev" style="font-size:13px;color:#a09880;cursor:pointer;background:none;border:none;font-family:inherit">‹</button>
        <button id="cal-next" style="font-size:13px;color:#a09880;cursor:pointer;background:none;border:none;font-family:inherit">›</button>
      </div>
    </div>
    <div style="background:#fff;border-radius:12px;padding:8px;margin-bottom:8px">
      <div style="display:grid;grid-template-columns:repeat(7,1fr);margin-bottom:2px">${headers}</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:1px">${cells.join('')}</div>
    </div>
    ${selectedDetail}
  `;
}

function bindEvents(log, completedTasks) {
  TAB.querySelectorAll('[data-seg]').forEach(btn => {
    btn.addEventListener('click', () => {
      _activeSeg = btn.dataset.seg;
      render();
    });
  });

  TAB.querySelector('#cal-prev')?.addEventListener('click', () => {
    _calMonth--;
    if (_calMonth < 0) { _calMonth = 11; _calYear--; }
    _calSelected = null;
    render();
  });

  TAB.querySelector('#cal-next')?.addEventListener('click', () => {
    const now = new Date();
    if (_calYear > now.getFullYear() || (_calYear === now.getFullYear() && _calMonth >= now.getMonth())) return;
    _calMonth++;
    if (_calMonth > 11) { _calMonth = 0; _calYear++; }
    _calSelected = null;
    render();
  });

  TAB.querySelectorAll('[data-cal-date]').forEach(el => {
    el.addEventListener('click', () => {
      const date = el.dataset.calDate;
      _calSelected = _calSelected === date ? null : date;
      render();
    });
  });
}

async function init() {
  await render();
  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'stats') {
      _calYear = new Date().getFullYear();
      _calMonth = new Date().getMonth();
      await render();
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
