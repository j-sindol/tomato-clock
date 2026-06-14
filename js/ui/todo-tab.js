import '../storage.js';
import { loadTasks, completeTask, deleteTask } from '../tasks.js';
import { showAddTask } from './add-task.js';
import { getStorage, setStorage } from '../storage.js';

const TAB = document.getElementById('tab-todo');

let activeSeg = 'todo'; // 'todo' | 'done'

async function render() {
  const tasks = await loadTasks();
  const timerState = await getStorage('timer');
  const activeTaskId = timerState ? timerState.activeTaskId : null;

  const todoTasks = tasks.filter(t => !t.completed);
  const doneTasks = tasks.filter(t => t.completed);
  const todayPoms = timerState ? timerState.pomCount : 0;

  TAB.innerHTML = `
    <div class="topbar">
      <span class="ttl"><span class="t">할</span><span class="c">일</span></span>
      <span class="today-badge">🍅 × ${todayPoms}</span>
      <button id="btn-add-task" style="background:none;border:none;cursor:pointer;
        width:26px;height:26px;display:flex;align-items:center;justify-content:center;
        border-radius:8px;background:var(--ewha-green)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
    </div>
    <div class="seg-ctrl" style="margin:2px 12px 0">
      <button class="seg-btn${activeSeg === 'todo' ? ' active' : ''}" data-seg="todo" style="flex:3">진행중 ${todoTasks.length}</button>
      <button class="seg-btn${activeSeg === 'done' ? ' active' : ''}" data-seg="done" style="flex:2">완료 ${doneTasks.length}</button>
    </div>
    <div style="border-top:2px solid var(--navb);margin:4px 0 0"></div>
    <div style="flex:1;overflow-y:auto;padding:6px 12px 8px">
      ${activeSeg === 'todo'
        ? (todoTasks.length === 0
          ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:24px 0">할일을 추가해보세요</div>'
          : todoTasks.map(t => taskCard(t, activeTaskId)).join(''))
        : (doneTasks.length === 0
          ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:24px 0">완료한 할일이 없어요</div>'
          : doneTasks.map(t => taskCard(t, null)).join(''))
      }
    </div>
  `;
  bindEvents();
}

function taskCard(t, activeTaskId) {
  const isActive = t.id === activeTaskId;
  const checkClass = t.completed ? 'done' : (isActive ? 'active' : '');
  const checkInner = t.completed ? '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : '';
  return `
    <div class="task-card${isActive ? ' active-task' : ''}" data-task-id="${t.id}">
      <div class="task-checkbox ${checkClass}" data-check-id="${t.id}">${checkInner}</div>
      <span class="task-name">${t.name}</span>
      <span class="task-tomatoes">🍅${t.done}/${t.est}</span>
    </div>
  `;
}

function bindEvents() {
  // Segmented control
  TAB.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSeg = btn.dataset.seg;
      render();
    });
  });

  // Add button
  TAB.querySelector('#btn-add-task')?.addEventListener('click', showAddTask);

  // Check/complete task
  TAB.querySelectorAll('[data-check-id]').forEach(el => {
    el.addEventListener('click', async e => {
      e.stopPropagation();
      const id = el.dataset.checkId;
      await completeTask(id);
      render();
    });
  });

  // Set active task (click on card)
  TAB.querySelectorAll('[data-task-id]').forEach(el => {
    el.addEventListener('click', async e => {
      if (e.target.dataset.checkId) return;
      const id = el.dataset.taskId;
      // Only set active task for non-completed tasks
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
