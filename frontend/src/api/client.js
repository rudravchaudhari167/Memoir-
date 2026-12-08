const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

async function request(path, options = {}) {
  const response = await fetch(path, options);
  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }
  if (!response.ok) {
    const msg = (data && data.error) || `Request failed (${response.status})`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  getBootstrap: () => request('/api/bootstrap'),

  // Memories
  getMemories: ({ keyword = '', category = 'All', mood = 'All', sort = 'newest' } = {}) => {
    const params = new URLSearchParams({ keyword, category, mood, sort });
    return request(`/api/memories?${params.toString()}`);
  },
  createMemory: (payload) =>
    request('/api/memories', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  updateMemory: (id, payload) =>
    request(`/api/memories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    }),
  deleteMemory: (id) => request(`/api/memories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Letters
  getLetters: () => request('/api/letters'),
  writeLetter: (payload) =>
    request('/api/letters', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  deleteLetter: (id) => request(`/api/letters/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Goals
  createGoal: (payload) =>
    request('/api/goals', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  updateGoal: (id, payload) =>
    request(`/api/goals/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    }),
  deleteGoal: (id) => request(`/api/goals/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Shopping
  createShoppingItem: (payload) =>
    request('/api/shopping', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  toggleShoppingItem: (id) => request(`/api/shopping/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteShoppingItem: (id) => request(`/api/shopping/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Tasks
  createTask: (title) =>
    request('/api/tasks', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ title }) }),
  toggleTask: (id) => request(`/api/tasks/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteTask: (id) => request(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Reminders
  createReminder: (payload) =>
    request('/api/reminders', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(payload) }),
  toggleReminder: (id) => request(`/api/reminders/${encodeURIComponent(id)}/toggle`, { method: 'PATCH' }),
  deleteReminder: (id) => request(`/api/reminders/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Notifications
  markAllNotificationsRead: () => request('/api/notifications/read-all', { method: 'POST' }),
  clearNotifications: () => request('/api/notifications', { method: 'DELETE' }),

  // Profile & Settings
  updateProfile: (userName) =>
    request('/api/profile', { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify({ userName }) }),
  backupData: (targetDir = '') =>
    request('/api/backup', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ targetDir }) }),
  restoreData: (sourceDir = '') =>
    request('/api/restore', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ sourceDir }) }),
  clearAllData: () => request('/api/data/clear', { method: 'POST' }),
  runThreadDemo: () => request('/api/thread-demo', { method: 'POST' }),
};
