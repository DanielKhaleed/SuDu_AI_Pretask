// Empty in dev (Vite proxies /api). Set VITE_API_URL to the backend URL when deployed.
const BASE_URL = import.meta.env.VITE_API_URL ?? '';
const TOKEN_KEY = 'pod_token';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { headers, ...options });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    throw new ApiError(body.error?.message ?? `Request failed (${res.status})`, res.status, body.error?.details);
  }
  return body;
}

export const ordersApi = {
  list({ limit = 20, offset = 0, status } = {}) {
    const params = new URLSearchParams({ limit, offset });
    if (status) params.set('status', status);
    return request(`/api/orders?${params}`);
  },
  create(order) {
    return request('/api/orders', { method: 'POST', body: JSON.stringify(order) });
  },
  updateStatus(id, status) {
    return request(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },
};
