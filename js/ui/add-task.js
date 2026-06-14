import '../storage.js';
import { addTask, loadTemplates, saveTemplates, addTemplate, deleteTemplate } from '../tasks.js';

// Create the overlay div and append to body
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

// Show the add-task overlay
function showAddTask() {
  overlay.style.display = 'flex';
  renderAdd();
}

// Hide the add-task overlay
function hideAddTask() {
  overlay.style.display = 'none';
}

// Render the add-task form
async function renderAdd() {
  const templates = await loadTemplates();
  overlay.innerHTML = `
    <div class="topbar" style="justify-content:space-between">
      <button id="btn-add-back" style="background:none;border:none;cursor:pointer;font-size:16px;color:#8a8070">←</button>
      <span class="ttl"><span class="t">할일</span> <span class="c">추가</span></span>
      <div style="width:24px"></div>
    </div>
    <div style="padding:0 12px;flex:1;overflow-y:auto">
      <div style="margin-bottom:16px">
        <input id="task-name-input" type="text" placeholder="할일 이름"
          style="width:100%;border:none;border-bottom:1.5px solid var(--navb);background:transparent;
                 font-size:13px;padding:6px 0;outline:none;color:#3a3020;font-family:inherit"/>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <span style="font-size:11px;color:#3a3020">예상 토마토 수</span>
        <div class="stepper" id="est-stepper">
          <button class="step-btn" id="est-dec">−</button>
          <span class="step-val" id="est-val">1<span class="step-unit">개</span></span>
          <button class="step-btn" id="est-inc">+</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:16px">
        <button id="btn-save-task" style="flex:1;padding:8px;background:var(--ewha-green);color:#fff;
          border:none;border-radius:8px;font-size:12px;cursor:pointer;font-family:inherit">추가</button>
        <button id="btn-save-template" style="padding:8px 12px;background:var(--ewha-gl);color:var(--ewha-green);
          border:none;border-radius:8px;font-size:11px;cursor:pointer;font-family:inherit">템플릿 저장</button>
      </div>
      ${templates.length > 0 ? `
        <div style="font-size:9px;color:#a09880;font-weight:600;letter-spacing:1px;margin-bottom:6px">템플릿</div>
        <div id="template-list">
          ${templates.map(t => `
            <div class="task-card" data-template-id="${t.id}" style="cursor:pointer">
              <span class="task-name">${t.name}</span>
              <span class="task-tomatoes">🍅×${t.est}</span>
              <button class="del-template" data-id="${t.id}"
                style="background:none;border:none;cursor:pointer;font-size:12px;color:#c0bbb4;padding:0 2px">×</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
  bindAddEvents();
}

// Bind events on the add-task form
function bindAddEvents() {
  let estVal = 1;

  // Back button
  overlay.querySelector('#btn-add-back').addEventListener('click', hideAddTask);

  // Stepper
  overlay.querySelector('#est-dec').addEventListener('click', () => {
    if (estVal > 1) { estVal--; overlay.querySelector('#est-val').innerHTML = `${estVal}<span class="step-unit">개</span>`; }
  });
  overlay.querySelector('#est-inc').addEventListener('click', () => {
    if (estVal < 9) { estVal++; overlay.querySelector('#est-val').innerHTML = `${estVal}<span class="step-unit">개</span>`; }
  });

  // Add task
  overlay.querySelector('#btn-save-task').addEventListener('click', async () => {
    const name = overlay.querySelector('#task-name-input').value.trim();
    if (!name) return;
    await addTask(name, estVal);
    hideAddTask();
    document.dispatchEvent(new CustomEvent('taskschanged'));
  });

  // Save template
  overlay.querySelector('#btn-save-template').addEventListener('click', async () => {
    const name = overlay.querySelector('#task-name-input').value.trim();
    if (!name) return;
    await addTemplate(name, estVal);
    renderAdd();
  });

  // Template click → fill form
  overlay.querySelectorAll('[data-template-id]').forEach(el => {
    el.addEventListener('click', async e => {
      if (e.target.classList.contains('del-template')) return;
      const templates = await loadTemplates();
      const t = templates.find(t => t.id === el.dataset.templateId);
      if (!t) return;
      overlay.querySelector('#task-name-input').value = t.name;
      estVal = t.est;
      overlay.querySelector('#est-val').innerHTML = `${estVal}<span class="step-unit">개</span>`;
    });
  });

  // Delete template
  overlay.querySelectorAll('.del-template').forEach(btn => {
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      await deleteTemplate(btn.dataset.id);
      renderAdd();
    });
  });
}

export { showAddTask, hideAddTask };
