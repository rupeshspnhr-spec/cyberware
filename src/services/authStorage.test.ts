import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_USERS,
  loginUser,
  registerUser,
  getRegisteredUsers,
  getCurrentUser,
  logoutUser,
  getUserHistory,
  addMessageScanToHistory,
} from './authStorage';

// Setup minimal localStorage mock for Node.js test environment
const mockStorage: Record<string, string> = {};
(globalThis as any).window = {
  localStorage: {
    getItem: (key: string) => mockStorage[key] || null,
    setItem: (key: string, val: string) => { mockStorage[key] = val; },
    removeItem: (key: string) => { delete mockStorage[key]; },
    clear: () => { Object.keys(mockStorage).forEach(k => delete mockStorage[k]); },
  },
};

test('loginUser rejects unregistered account with explicit error and guidance flag', () => {
  const result = loginUser('nonexistent.user.test@example.com', 'password123');
  assert.equal(result.success, false);
  assert.equal(result.isUnregistered, true);
  assert.match(result.error || '', /No account found/i);
  assert.match(result.error || '', /Create Account/i);
});

test('loginUser rejects empty email input', () => {
  const result = loginUser('   ');
  assert.equal(result.success, false);
  assert.match(result.error || '', /valid email address/i);
});

test('registerUser creates account with exact requested name', () => {
  const email = `testuser_${Date.now()}@cyberaware.in`;
  const name = 'Dr. Priya Venkatesh';
  const regResult = registerUser(name, email, 'securePass!123', 'researcher');

  assert.equal(regResult.success, true);
  assert.ok(regResult.user);
  assert.equal(regResult.user.name, name);
  assert.equal(regResult.user.email, email.toLowerCase());
  assert.equal(regResult.user.role, 'researcher');

  // Verify logging in with this newly registered account succeeds and returns the exact name
  const loginResult = loginUser(email, 'securePass!123');
  assert.equal(loginResult.success, true);
  assert.ok(loginResult.user);
  assert.equal(loginResult.user.name, name);
  assert.equal(loginResult.user.id, regResult.user.id);
});

test('registerUser rejects duplicate email registration', () => {
  const email = 'duplicate.test@example.com';
  const first = registerUser('First User', email);
  assert.equal(first.success, true);

  const second = registerUser('Second User', email);
  assert.equal(second.success, false);
  assert.match(second.error || '', /already exists/i);
});

test('demo users can sign in and retrieve preloaded history', () => {
  const demo = DEMO_USERS[0];
  const loginRes = loginUser(demo.email);
  assert.equal(loginRes.success, true);
  assert.ok(loginRes.user);
  assert.equal(loginRes.user.name, demo.name);

  const history = getUserHistory(loginRes.user.id);
  assert.ok(history.messageScans.length > 0);
  assert.ok(history.urlScans.length > 0);
  assert.ok(history.quizAttempts.length > 0);
});

test('addMessageScanToHistory saves and retrieves user history correctly', () => {
  const userId = 'test_history_user_1';
  const scan = addMessageScanToHistory(userId, {
    snippet: 'Suspicious electricity bill disconnection warning',
    fullText: 'Your power will be cut tonight at 9:30pm unless you pay immediately.',
    riskLevel: 'HIGH',
    indicativeScore: 85,
    indicatorCount: 2,
    summary: 'Electricity urgency scam',
  });

  assert.ok(scan.id);
  assert.equal(scan.riskLevel, 'HIGH');

  const history = getUserHistory(userId);
  assert.equal(history.messageScans.length, 1);
  assert.equal(history.messageScans[0].snippet, scan.snippet);
});
