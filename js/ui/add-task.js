import '../storage.js';
import { addTask, loadTemplates, addTemplate, deleteTemplate } from '../tasks.js';
import { getStorage } from '../storage.js';
import { loadSettings } from '../settings.js';

function createOverlay() {
  const div = document.createElement('div');
  div.id = 'screen-add';
  div.style.cssText = `
    position:absolute;top:0;left:0;width:240px;height:400px;
    background:var(--bg);display:none;flex-direction:column;z-index:10;
  `;
  document.body.appendChild(div);
  return div;
}

const overlay = createOverlay();
let _est = 1;

export function showAddTask() {
  _est = 1;
  overlay.style.display = 'flex';
  renderAdd();
}

export function hideAddTask() {
  overlay.style.display = 'none';
}

function fmtMins(m) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  if (h > 0 && min > 0) return `${h}h ${min}m`;
  if (h > 0) return `${h}h`;
  return `${min}m`;
}

async function renderAdd() {
  const [templates, timerState, settings] = await Promise.all([
    loadTemplates(),
    getStorage('timer'),
    loadSettings(),
  ]);
  const todayPoms = timerState?.pomCount ?? 0;
  const workMin = settings.workMin || 25;
  const savedName = overlay.querySelector('#task-name-input')?.value ?? '';

  overlay.innerHTML = `
    <div class="topbar">
      <span id="btn-add-back" style="font-size:22px;color:#8a8070;cursor:pointer;font-weight:300;
        line-height:1;background:none;border:none;padding:0;font-family:inherit">‹</span>
      <span class="today-badge">오늘 🍅 × ${todayPoms}</span>
    </div>
    <div style="display:flex;flex-direction:column;flex:1;overflow:hidden;padding:4px 12px 0">

      <!-- 이름 + 추가 버튼 -->
      <div style="display:flex;gap:6px;align-items:flex-end;margin-bottom:14px;flex-shrink:0">
        <input id="task-name-input" type="text" placeholder="할일 이름"
          style="flex:1;border:none;border-bottom:1.5px solid var(--navb);background:transparent;
                 outline:none;padding:5px 2px;font-size:12px;font-family:'Segoe UI',sans-serif;color:#2a2a1a"
          value="${savedName}"/>
        <button id="btn-add-submit"
          style="background:var(--ewha-green);color:white;border:none;border-radius:10px;
                 width:28px;height:28px;font-size:16px;font-weight:700;cursor:pointer;
                 flex-shrink:0;display:flex;align-items:center;justify-content:center;font-family:inherit">+</button>
      </div>

      <!-- 예상 🍅 수 -->
      <div style="flex-shrink:0;margin-bottom:4px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <span style="font-size:10px;color:#5a5040;font-weight:600">예상 🍅 수</span>
          <span style="font-size:8.5px;color:#b8b2a8">🍅 = ${workMin}m</span>
        </div>
        <div class="stepper">
          <button class="step-btn" id="est-dec">−</button>
          <span class="step-val" id="est-val">${_est}</span>
          <span class="step-unit">개</span>
          <button class="step-btn" id="est-inc">+</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <span style="font-size:9px;color:#8a8070">총 예상: <b id="total-est"
            style="color:var(--ewha-green);font-weight:600">${fmtMins(_est * workMin)}</b></span>
          <button id="btn-save-template"
            style="background:none;border:1px solid var(--navb);color:#8a8070;border-radius:6px;
                   padding:3px 10px;font-size:8.5px;cursor:pointer;white-space:nowrap;font-family:inherit">템플릿 저장</button>
        </div>
      </div>

      <div style="height:1px;background:#dedad2;margin:10px 0 8px;flex-shrink:0"></div>
      <div style="font-size:9px;color:#a09880;letter-spacing:1px;font-weight:600;margin-bottom:5px;flex-shrink:0">자주 쓰는 할일</div>

      <!-- 템플릿 목록 -->
      <div style="overflow-y:auto;flex:1;min-height:0;display:flex;flex-direction:column;gap:4px;padding-bottom:8px">
        ${templates.length === 0
          ? '<div style="text-align:center;font-size:11px;color:#c0bbb4;padding:12px 0">저장된 템플릿이 없어요</div>'
          : templates.map(t => `
            <div class="task-card" data-template-id="${t.id}" style="cursor:pointer;flex-shrink:0">
              <span class="task-name">${t.name}</span>
              <span class="task-tomatoes">🍅 ${t.est}</span>
              <button class="del-template" data-id="${t.id}"
                style="background:none;border:none;cursor:pointer;font-size:12px;
                       color:#c0bbb4;padding:0 2px;flex-shrink:0">×</button>
            </div>
          `).join('')}
      </div>
    </div>
  `;
  bindAddEvents(workMin);
}

function bindAddEvents(workMin) {
  function updateEst(val) {
    _est = val;
    overlay.querySelector('#est-val').textContent = val;
    overlay.querySelector('#total-est').textContent = fmtMins(val * workMin);
  }

  async function submitTask() {
    const name = overlay.querySelector('#task-name-input').value.trim();
    if (!name) return;
    await addTask(name, _est);
    hideAddTask();
    document.dispatchEvent(new CustomEvent('taskschanged'));
  }

  overlay.querySelector('#btn-add-back').addEventListener('click', hideAddTask);

  overlay.querySelector('#est-dec').addEventListener('click', () => {
    if (_est > 1) updateEst(_est - 1);
  });
  overlay.querySelector('#est-inc').addEventListener('click', () => {
    if (_est < 9) updateEst(_est + 1);
  });

  overlay.querySelector('#btn-add-submit').addEventListener('click', submitTask);
  overlay.querySelector('#task-name-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitTask();
  });

  overlay.querySelector('#btn-save-template').addEventListener('click', async () => {
    const name = overlay.querySelector('#task-name-input').value.trim();
    if (!name) return;
    await addTemplate(name, _est);
    renderAdd();
  });

  overlay.querySelectorAll('[data-template-id]').forEach(el => {
    el.addEventListener('click', async e => {
      if (e.target.classList.contains('del-template')) return;
      const templates = await loadTemplates();
      const t = templates.find(t => t.id === el.dataset.templateId);
      if (!t) return;
      overlay.querySelector('#task-name-input').value = t.name;
      updateEst(t.est);
    });
  });

  overlay.querySelectorAll('.del-template').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      await deleteTemplate(btn.dataset.id);
      renderAdd();
    });
  });
}
