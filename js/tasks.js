// js/tasks.js

import { getStorage, setStorage } from './storage.js';

function makeId() {
  return Date.now().toString() + Math.random().toString(36).slice(2, 7);
}

// Load all tasks from storage
export async function loadTasks() {
  const tasks = await getStorage('tasks');
  return tasks || [];
}

// Save task list to storage
export async function saveTasks(tasks) {
  await setStorage('tasks', tasks);
}

// Add a new task, returns the updated task list
export async function addTask(name, est) {
  const tasks = await loadTasks();
  tasks.push({ id: makeId(), name, est, done: 0, completed: false });
  await saveTasks(tasks);
  return tasks;
}

// Mark a task's completed field true, returns updated task list
export async function completeTask(id) {
  const tasks = await loadTasks();
  const t = tasks.find(t => t.id === id);
  if (t) t.completed = true;
  await saveTasks(tasks);
  return tasks;
}

// Delete a task by id, returns updated task list
export async function deleteTask(id) {
  const tasks = await loadTasks();
  const updated = tasks.filter(t => t.id !== id);
  await saveTasks(updated);
  return updated;
}

// Increment done count on a task (used when a pomodoro completes)
export async function incrementDone(id) {
  const tasks = await loadTasks();
  const t = tasks.find(t => t.id === id);
  if (t) t.done += 1;
  await saveTasks(tasks);
  return tasks;
}

// Load all templates
export async function loadTemplates() {
  const templates = await getStorage('templates');
  return templates || [];
}

// Save templates list
export async function saveTemplates(templates) {
  await setStorage('templates', templates);
}

// Add a template, returns updated templates
export async function addTemplate(name, est) {
  const templates = await loadTemplates();
  templates.push({ id: makeId(), name, est });
  await saveTemplates(templates);
  return templates;
}

// Delete a template by id, returns updated templates
export async function deleteTemplate(id) {
  const templates = await loadTemplates();
  const updated = templates.filter(t => t.id !== id);
  await saveTemplates(updated);
  return updated;
}

export { makeId };
