// js/storage.js

function getStorage(key) {
  return new Promise(resolve => {
    chrome.storage.local.get([key], result => resolve(result[key]));
  });
}

function setStorage(key, value) {
  return new Promise(resolve => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

function getStorageMulti(keys) {
  return new Promise(resolve => {
    chrome.storage.local.get(keys, resolve);
  });
}

function setStorageMulti(obj) {
  return new Promise(resolve => {
    chrome.storage.local.set(obj, resolve);
  });
}

// Dual export: ES module for browser, CJS for Jest
const _exports = { getStorage, setStorage, getStorageMulti, setStorageMulti };
if (typeof module !== 'undefined') module.exports = _exports;
