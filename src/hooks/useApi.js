const API_URL = import.meta.env.VITE_API_URL || '/api';
const tg = window.Telegram?.WebApp;

async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  // Добавляем данные Telegram для авторизации
  if (tg?.initData) {
    headers['X-Telegram-Init-Data'] = tg.initData;
  }

  // Для разработки без Telegram
  if (!tg?.initData && import.meta.env.DEV) {
    headers['X-Dev-User-Id'] = '123456789';
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, data) => request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint, data) => request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' })
};
