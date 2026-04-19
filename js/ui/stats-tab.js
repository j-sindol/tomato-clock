import '../storage.js';
import { loadStatsLog, lastNDays } from '../stats.js';
import { loadSettings } from '../settings.js';
import { getStorage } from '../storage.js';

const TAB = document.getElementById('tab-stats');

async function render() {
  const [log, settings, timerState] = await Promise.all([
    loadStatsLog(),
    loadSettings(),
    getStorage('timer'),
  ]);

  const days = lastNDays(log, 7);
  const todayPoms = timerState ? timerState.pomCount : (days[days.length - 1]?.poms || 0);
  const dailyGoal = settings.dailyGoal || 8;
  const maxPoms = Math.max(...days.map(d => d.poms), dailyGoal, 1);

  // Weekly total
  const weekTotal = days.reduce((s, d) => s + d.poms, 0);
  const weekMins = days.reduce((s, d) => s + d.mins, 0);

  // Day-of-week labels (Mon=월, Tue=화, ... Sun=일)
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const barLabels = days.map(d => DOW[new Date(d.date + 'T12:00:00').getDay()]);

  // Bar chart (7 bars)
  const BAR_MAX_H = 60; // px
  const bars = days.map((d, i) => {
    const barH = d.poms > 0 ? Math.max(4, Math.round((d.poms / maxPoms) * BAR_MAX_H)) : 0;
    const isToday = i === 6;
    const goalH = Math.round((dailyGoal / maxPoms) * BAR_MAX_H);
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;flex:1">
        <div style="height:${BAR_MAX_H}px;display:flex;align-items:flex-end;position:relative;width:100%">
          ${isToday ? `<div style="position:absolute;bottom:${goalH}px;left:0;right:0;border-top:1px dashed var(--ewha-coral);opacity:0.6"></div>` : ''}
          <div style="width:100%;height:${barH}px;background:${isToday ? 'var(--ewha-coral)' : 'var(--ewha-gl)'};
            border-radius:3px 3px 0 0;min-height:${d.poms > 0 ? 4 : 0}px"></div>
        </div>
        <span style="font-size:8px;color:${isToday ? 'var(--ewha-green)' : '#a09880'};font-weight:${isToday ? '700' : '400'}">${barLabels[i]}</span>
      </div>
    `;
  }).join('');

  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl"><span class="t">통</span><span class="c">계</span></span>
      <span class="today-badge">오늘 🍅 × ${todayPoms}</span>
    </div>
    <div style="flex:1;overflow-y:auto;padding:8px 12px 12px">

      <!-- Today card -->
      <div style="background:#fff;border-radius:12px;padding:10px 14px;margin-bottom:8px">
        <div style="font-size:9px;color:#a09880;letter-spacing:1px;font-weight:600;margin-bottom:6px">오늘</div>
        <div style="display:flex;justify-content:space-around">
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:800;color:var(--ewha-coral)">${todayPoms}</div>
            <div style="font-size:9px;color:#a09880">토마토</div>
          </div>
          <div style="width:1px;background:#f0ede6"></div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:800;color:var(--ewha-green)">${Math.round((timerState ? timerState.pomCount * settings.workMin : 0))} </div>
            <div style="font-size:9px;color:#a09880">분</div>
          </div>
          <div style="width:1px;background:#f0ede6"></div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:800;color:#8a8070">${dailyGoal}</div>
            <div style="font-size:9px;color:#a09880">목표</div>
          </div>
        </div>
      </div>

      <!-- Weekly bar chart -->
      <div style="background:#fff;border-radius:12px;padding:10px 14px;margin-bottom:8px">
        <div style="font-size:9px;color:#a09880;letter-spacing:1px;font-weight:600;margin-bottom:8px">이번 주 (합계 🍅×${weekTotal})</div>
        <div style="display:flex;gap:2px;align-items:flex-end;height:${BAR_MAX_H + 20}px">
          ${bars}
        </div>
      </div>

      <!-- Weekly summary -->
      <div style="background:#fff;border-radius:12px;padding:10px 14px">
        <div style="font-size:9px;color:#a09880;letter-spacing:1px;font-weight:600;margin-bottom:6px">주간 요약</div>
        <div style="display:flex;justify-content:space-around">
          <div style="text-align:center">
            <div style="font-size:18px;font-weight:800;color:var(--ewha-coral)">${weekTotal}</div>
            <div style="font-size:9px;color:#a09880">총 토마토</div>
          </div>
          <div style="width:1px;background:#f0ede6"></div>
          <div style="text-align:center">
            <div style="font-size:18px;font-weight:800;color:var(--ewha-green)">${weekMins}</div>
            <div style="font-size:9px;color:#a09880">총 분</div>
          </div>
          <div style="width:1px;background:#f0ede6"></div>
          <div style="text-align:center">
            <div style="font-size:18px;font-weight:800;color:#8a8070">${weekTotal > 0 ? (weekTotal / 7).toFixed(1) : '0'}</div>
            <div style="font-size:9px;color:#a09880">일 평균</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function init() {
  await render();
  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'stats') await render();
  });
}

document.addEventListener('DOMContentLoaded', init);
