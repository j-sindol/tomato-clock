import '../storage.js';
import { loadTasks, completeTask } from '../tasks.js';
import { showAddTask } from './add-task.js';
import { getStorage, setStorage } from '../storage.js';

const TAB = document.getElementById('tab-todo');

async function render() {
  const tasks = await loadTasks();
  const timerState = await getStorage('timer');
  const activeTaskId = timerState?.activeTaskId ?? null;
  const todayPoms = timerState?.pomCount ?? 0;

  const todoTasks = tasks.filter(t => !t.completed);
  const doneTasks = tasks.filter(t => t.completed);

  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl" style="font-size:12px"><span class="t">TOMATO</span><span class="c"> CLOCK</span></span>
      <button id="btn-add-task" style="width:26px;height:26px;border-radius:8px;border:none;
        background:var(--ewha-coral);color:#fff;font-size:18px;font-weight:300;cursor:pointer;
        display:flex;align-items:center;justify-content:center;line-height:1;font-family:inherit">+</button>
    </div>
    <div style="flex:1;overflow:hidden;display:flex;flex-direction:column;min-height:0">
      <!-- 진행 -->
      <div style="overflow-y:auto;flex:3;min-height:0;padding:6px 12px 8px">
        <div class="section-label">진행 (${todoTasks.length})</div>
        ${todoTasks.length === 0
          ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:16px 0">할일을 추가해보세요</div>'
          : todoTasks.map(t => todoCard(t, activeTaskId)).join('')}
      </div>
      <!-- 구분선 + 완료 -->
      <div style="overflow-y:auto;flex:2;min-height:0;padding:8px 12px 6px;border-top:2px solid var(--navb)">
        <div class="section-label">완료 (${doneTasks.length})</div>
        ${doneTasks.length === 0
          ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:16px 0">완료한 할일이 없어요</div>'
          : doneTasks.map(doneCard).join('')}
      </div>
    </div>
  `;
  bindEvents();
}

function todoCard(t, activeTaskId) {
  const isActive = t.id === activeTaskId;
  return `
    <div class="task-card${isActive ? ' active-task' : ''}" data-task-id="${t.id}" style="margin-bottom:4px">
      <div class="task-checkbox${isActive ? ' active' : ''}" data-check-id="${t.id}"></div>
      <span class="task-name">${t.name}</span>
      <span class="task-tomatoes">🍅 ${t.done}/${t.est}</span>
    </div>
  `;
}

function doneCard(t) {
  return `
    <div style="background:#f5f2ec;border-radius:10px;padding:7px 10px;margin-bottom:4px;
      display:flex;align-items:center;gap:8px;opacity:0.7">
      <div style="width:14px;height:14px;border-radius:50%;background:var(--ewha-green);
        display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <svg width="8" height="8" viewBox="0 0 10 10">
          <polyline points="2,5 4,8 8,2" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </div>
      <span style="flex:1;font-size:11px;color:#8a8070;text-decoration:line-through">${t.name}</span>
      <span style="font-size:10px;color:#c0bbb4;opacity:0.5">🍅 ${t.est}</span>
    </div>
  `;
}

function bindEvents() {
  TAB.querySelector('#btn-add-task')?.addEventListener('click', showAddTask);

  TAB.querySelectorAll('[data-check-id]').forEach(el => {
    el.addEventListener('click', async e => {
      e.stopPropagation();
      await completeTask(el.dataset.checkId);
      render();
    });
  });

  TAB.querySelectorAll('[data-task-id]').forEach(el => {
    el.addEventListener('click', async e => {
      if (e.target.dataset.checkId) return;
      const id = el.dataset.taskId;
      const tasks = await loadTasks();
      const task = tasks.find(t => t.id === id);
      if (!task || task.completed) return;
      const timerState = (await getStorage('timer')) || {};
      timerState.activeTaskId = id;
      await setStorage('timer', timerState);
      render();
    });
  });
}

async function init() {
  await render();
  document.addEventListener('tabchange', async e => {
    if (e.detail.tab === 'todo') await render();
  });
  document.addEventListener('taskschanged', render);
}

document.addEventListener('DOMContentLoaded', init);
