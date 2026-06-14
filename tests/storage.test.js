const { getStorage, setStorage, getStorageMulti, setStorageMulti } = require('../js/storage.js');

// Mock chrome.storage.local
global.chrome = {
  runtime: { lastError: null },
  storage: {
    local: {
      get: jest.fn((keys, cb) => cb({ testKey: 'testVal' })),
      set: jest.fn((obj, cb) => cb()),
    }
  }
};

beforeEach(() => {
  jest.clearAllMocks();
  chrome.runtime.lastError = null;
  chrome.storage.local.get.mockImplementation((keys, cb) => cb({ testKey: 'testVal' }));
  chrome.storage.local.set.mockImplementation((obj, cb) => cb());
});

test('getStorage returns value for key', async () => {
  const result = await getStorage('testKey');
  expect(result).toBe('testVal');
});

test('setStorage calls chrome.storage.local.set', async () => {
  await setStorage('foo', 'bar');
  expect(chrome.storage.local.set).toHaveBeenCalledWith({ foo: 'bar' }, expect.any(Function));
});

test('getStorageMulti returns full result object', async () => {
  const result = await getStorageMulti(['testKey']);
  expect(result).toEqual({ testKey: 'testVal' });
});

test('setStorageMulti calls chrome.storage.local.set with object', async () => {
  await setStorageMulti({ a: 1, b: 2 });
  expect(chrome.storage.local.set).toHaveBeenCalledWith({ a: 1, b: 2 }, expect.any(Function));
});

test('getStorage rejects on chrome.runtime.lastError', async () => {
  const err = new Error('storage error');
  chrome.storage.local.get.mockImplementation((keys, cb) => {
    chrome.runtime.lastError = err;
    cb({});
  });
  await expect(getStorage('testKey')).rejects.toBe(err);
});

test('setStorage rejects on chrome.runtime.lastError', async () => {
  const err = new Error('storage error');
  chrome.storage.local.set.mockImplementation((obj, cb) => {
    chrome.runtime.lastError = err;
    cb();
  });
  await expect(setStorage('foo', 'bar')).rejects.toBe(err);
});
