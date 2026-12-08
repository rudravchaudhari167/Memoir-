import { localStore } from './localStore.js';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

let backendMode = isLocalHost ? null : 'browser'; // null = probe once on localhost, 'java' = Core Java server, 'browser' = standalone localStorage

async function requestJavaApi(path, options = {}) {
  const response = await fetch(path, options);
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();

  // If static host returns HTML fallback (e.g. Vercel SPA rewrite) or 404/405, treat as unavailable Java backend
  if (!contentType.includes('application/json')) {
    const err = new Error('Java backend API unavailable');
    err.isUnavailable = true;
    throw err;
  }

  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      const err = new Error('Invalid JSON response from API');
      err.isUnavailable = true;
      throw err;
    }
  }

  if (!response.ok) {
    const err = new Error((data && data.error) || `Request failed (${response.status})`);
    if (response.status === 404 || response.status >= 502) {
      err.isUnavailable = true;
    }
    throw err;
  }

  return data;
}

async function callWithFallback(javaFn, localFn) {
  if (backendMode === 'browser') {
    return localFn();
  }
  try {
    const res = await javaFn();
    backendMode = 'java';
    return res;
  } catch (err) {
    if (err?.isUnavailable || err?.name === 'TypeError') {
      backendMode = 'browser';
      return localFn();
    }
    throw err;
  }
}

export const api = {
  getBootstrap: () =>
    callWithFallback(
      async () => {
        const res = await requestJavaApi('/api/bootstrap');
        return { ...res, storageMode: 'java' };
      },
      () => localStore.getBootstrap()
    ),

  // Memories
  createMemory: (payload) =>
    callWithFallback(
      () => requestJavaApi('/api/memories', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
      () => localStore.createMemory(payload)
    ),
  updateMemory: (id, payload) =>
    callWithFallback(
      () =>
        requestJavaApi(`/api/memories/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      () => localStore.updateMemory(id, payload)
    ),
  deleteMemory: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/memories/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteMemory(id)
    ),

  // Letters
  writeLetter: (payload) =>
    callWithFallback(
      () => requestJavaApi('/api/letters', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
      () => localStore.writeLetter(payload)
    ),
  deleteLetter: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/letters/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteLetter(id)
    ),

  // Goals
  createGoal: (payload) =>
    callWithFallback(
      () => requestJavaApi('/api/goals', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
      () => localStore.createGoal(payload)
    ),
  updateGoal: (id, payload) =>
    callWithFallback(
      () =>
        requestJavaApi(`/api/goals/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        }),
      () => localStore.updateGoal(id, payload)
    ),
  deleteGoal: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/goals/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteGoal(id)
    ),

  // Shopping
  createShoppingItem: (payload) =>
    callWithFallback(
      () => requestJavaApi('/api/shopping', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
      () => localStore.createShoppingItem(payload)
    ),
  toggleShoppingItem: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/shopping/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
      () => localStore.toggleShoppingItem(id)
    ),
  deleteShoppingItem: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/shopping/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteShoppingItem(id)
    ),

  // Tasks
  createTask: (title) =>
    callWithFallback(
      () => requestJavaApi('/api/tasks', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ title }) }),
      () => localStore.createTask(title)
    ),
  toggleTask: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/tasks/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
      () => localStore.toggleTask(id)
    ),
  deleteTask: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteTask(id)
    ),

  // Reminders
  createReminder: (payload) =>
    callWithFallback(
      () => requestJavaApi('/api/reminders', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
      () => localStore.createReminder(payload)
    ),
  toggleReminder: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/reminders/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
      () => localStore.toggleReminder(id)
    ),
  deleteReminder: (id) =>
    callWithFallback(
      () => requestJavaApi(`/api/reminders/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      () => localStore.deleteReminder(id)
    ),

  // Notifications
  markAllNotificationsRead: () =>
    callWithFallback(
      () => requestJavaApi('/api/notifications/read-all', { method: 'POST' }),
      () => localStore.markAllNotificationsRead()
    ),
  clearNotifications: () =>
    callWithFallback(
      () => requestJavaApi('/api/notifications', { method: 'DELETE' }),
      () => localStore.clearNotifications()
    ),

  // Profile & Settings
  updateProfile: (userName) =>
    callWithFallback(
      () => requestJavaApi('/api/profile', { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify({ userName }) }),
      () => localStore.updateProfile(userName)
    ),
  backupData: (targetDir = '') =>
    callWithFallback(
      () => requestJavaApi('/api/backup', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ targetDir }) }),
      () => {
        throw new Error('Folder backup requires local Java server. Use "Download JSON Snapshot" in web mode.');
      }
    ),
  restoreData: (sourceDir = '') =>
    callWithFallback(
      () => requestJavaApi('/api/restore', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ sourceDir }) }),
      () => {
        throw new Error('Folder restore requires local Java server.');
      }
    ),
  clearAllData: () =>
    callWithFallback(
      () => requestJavaApi('/api/data/clear', { method: 'POST' }),
      () => localStore.clearAllData()
    ),
  runThreadDemo: () =>
    callWithFallback(
      () => requestJavaApi('/api/thread-demo', { method: 'POST' }),
      () => localStore.runThreadDemo()
    ),
};
