// js/tasks.js

// Import storage functions (will be available as globals in browser, require in Node)
let getStorage, setStorage;
if (typeof module !== 'undefined' && module.exports) {
  const storage = require('./storage.js');
  getStorage = storage.getStorage;
  setStorage = storage.setStorage;
}

function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

// Load all tasks from storage
async function loadTasks() {
  const tasks = await getStorage('tasks');
  return tasks || [];
}

// Save task list to storage
async function saveTasks(tasks) {
  await setStorage('tasks', tasks);
}

// Add a new task, returns the updated task list
async function addTask(name, est) {
  const tasks = await loadTasks();
  tasks.push({ id: makeId(), name, est, done: 0, completed: false });
  await saveTasks(tasks);
  return tasks;
}

// Mark a task's completed field true, returns updated task list
async function completeTask(id) {
  const tasks = await loadTasks();
  const t = tasks.find(t => t.id === id);
  if (t) t.completed = true;
  await saveTasks(tasks);
  return tasks;
}

// Delete a task by id, returns updated task list
async function deleteTask(id) {
  const tasks = await loadTasks();
  const updated = tasks.filter(t => t.id !== id);
  await saveTasks(updated);
  return updated;
}

// Increment done count on a task (used when a pomodoro completes)
async function incrementDone(id) {
  const tasks = await loadTasks();
  const t = tasks.find(t => t.id === id);
  if (t) t.done += 1;
  await saveTasks(tasks);
  return tasks;
}

// Load all templates
async function loadTemplates() {
  const templates = await getStorage('templates');
  return templates || [];
}

// Save templates list
async function saveTemplates(templates) {
  await setStorage('templates', templates);
}

// Add a template, returns updated templates
async function addTemplate(name, est) {
  const templates = await loadTemplates();
  templates.push({ id: makeId(), name, est });
  await saveTemplates(templates);
  return templates;
}

// Delete a template by id, returns updated templates
async function deleteTemplate(id) {
  const templates = await loadTemplates();
  const updated = templates.filter(t => t.id !== id);
  await saveTemplates(updated);
  return updated;
}

// Dual export: CJS for Jest, browser global otherwise
const _exports = {
  makeId,
  loadTasks,
  saveTasks,
  addTask,
  completeTask,
  deleteTask,
  incrementDone,
  loadTemplates,
  saveTemplates,
  addTemplate,
  deleteTemplate
};

if (typeof module !== 'undefined') {
  module.exports = _exports;
} else {
  Object.assign(window, _exports);
}
