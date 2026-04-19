// Mock chrome.storage.local BEFORE requiring tasks
global.chrome = {
  runtime: { lastError: null },
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn((obj, cb) => cb()),
    }
  }
};

const {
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
} = require('../js/tasks.js');

// Mock getStorage and setStorage from storage.js
jest.mock('../js/storage.js', () => ({
  getStorage: jest.fn(),
  setStorage: jest.fn(),
  getStorageMulti: jest.fn(),
  setStorageMulti: jest.fn(),
}));

const { getStorage, setStorage } = require('../js/storage.js');

beforeEach(() => {
  jest.clearAllMocks();
  chrome.runtime.lastError = null;
  chrome.storage.local.set.mockImplementation((obj, cb) => cb());
  chrome.storage.local.get.mockImplementation((keys, cb) => cb({}));

  // Default mocks: empty storage
  getStorage.mockResolvedValue(null);
  setStorage.mockResolvedValue(undefined);
});

// --- TASK TESTS ---

test('loadTasks() returns [] when storage is empty', async () => {
  getStorage.mockResolvedValue(null);
  const result = await loadTasks();
  expect(result).toEqual([]);
  expect(getStorage).toHaveBeenCalledWith('tasks');
});

test('addTask() adds a task with correct shape', async () => {
  getStorage.mockResolvedValue([]);
  const result = await addTask('Focus work', 3);

  expect(result).toHaveLength(1);
  const task = result[0];
  expect(task.name).toBe('Focus work');
  expect(task.est).toBe(3);
  expect(task.done).toBe(0);
  expect(task.completed).toBe(false);
  expect(task.id).toBeDefined();

  expect(setStorage).toHaveBeenCalledWith('tasks', result);
});

test('completeTask() sets completed true', async () => {
  const mockTask = { id: 'task1', name: 'Test', est: 2, done: 0, completed: false };
  getStorage.mockResolvedValue([mockTask]);

  const result = await completeTask('task1');

  expect(result).toHaveLength(1);
  expect(result[0].completed).toBe(true);
  expect(result[0].id).toBe('task1');
  expect(setStorage).toHaveBeenCalledWith('tasks', result);
});

test('deleteTask() removes task by id', async () => {
  const mockTasks = [
    { id: 'task1', name: 'Test 1', est: 2, done: 0, completed: false },
    { id: 'task2', name: 'Test 2', est: 3, done: 0, completed: false }
  ];
  getStorage.mockResolvedValue(mockTasks);

  const result = await deleteTask('task1');

  expect(result).toHaveLength(1);
  expect(result[0].id).toBe('task2');
  expect(setStorage).toHaveBeenCalledWith('tasks', result);
});

test('incrementDone() increments done count', async () => {
  const mockTask = { id: 'task1', name: 'Test', est: 3, done: 1, completed: false };
  getStorage.mockResolvedValue([mockTask]);

  const result = await incrementDone('task1');

  expect(result).toHaveLength(1);
  expect(result[0].done).toBe(2);
  expect(setStorage).toHaveBeenCalledWith('tasks', result);
});

// --- TEMPLATE TESTS ---

test('loadTemplates() returns [] when storage is empty', async () => {
  getStorage.mockResolvedValue(null);
  const result = await loadTemplates();
  expect(result).toEqual([]);
  expect(getStorage).toHaveBeenCalledWith('templates');
});

test('addTemplate() adds a template with correct shape', async () => {
  getStorage.mockResolvedValue([]);
  const result = await addTemplate('Daily Standup', 2);

  expect(result).toHaveLength(1);
  const template = result[0];
  expect(template.name).toBe('Daily Standup');
  expect(template.est).toBe(2);
  expect(template.id).toBeDefined();

  expect(setStorage).toHaveBeenCalledWith('templates', result);
});

test('deleteTemplate() removes template by id', async () => {
  const mockTemplates = [
    { id: 'tpl1', name: 'Template 1', est: 2 },
    { id: 'tpl2', name: 'Template 2', est: 3 }
  ];
  getStorage.mockResolvedValue(mockTemplates);

  const result = await deleteTemplate('tpl1');

  expect(result).toHaveLength(1);
  expect(result[0].id).toBe('tpl2');
  expect(setStorage).toHaveBeenCalledWith('templates', result);
});
