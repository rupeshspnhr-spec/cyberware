import test from 'node:test';
import assert from 'node:assert/strict';
import { isElectron } from './isElectron';

test('isElectron returns false in standard browser / node environment without electronAPI', () => {
  assert.equal(isElectron(), false);
});

test('isElectron returns true when window.electronAPI.isElectron is set', () => {
  (globalThis as any).window = {
    electronAPI: {
      isElectron: true,
      platform: 'win32',
      version: '1.0.0',
    },
  };
  assert.equal(isElectron(), true);
  delete (globalThis as any).window;
});

test('isElectron returns true when navigator.userAgent includes electron', () => {
  (globalThis as any).window = {};
  const originalUserAgent = Object.getOwnPropertyDescriptor(globalThis.navigator, 'userAgent');
  Object.defineProperty(globalThis.navigator, 'userAgent', {
    value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Electron/45.5.0 Safari/537.36',
    configurable: true,
  });
  assert.equal(isElectron(), true);
  if (originalUserAgent) {
    Object.defineProperty(globalThis.navigator, 'userAgent', originalUserAgent);
  }
  delete (globalThis as any).window;
});
