const RAW_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export function fetchHealth() {
  return request('/api/health');
}

export function fetchProducts(category = 'All', query = '') {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (query && query.trim()) params.set('q', query.trim());
  const qs = params.toString();
  return request(`/api/products${qs ? `?${qs}` : ''}`);
}

export function fetchKendras() {
  return request('/api/kendras');
}

export function verifyBatchCode(code) {
  return request(`/api/verify/${encodeURIComponent(code.trim())}`);
}

export function createOrder(payload) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function submitInquiry(payload) {
  return request('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

// Admin API helpers
export function adminLogin(password) {
  return request('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password })
  });
}

export function fetchAdminDashboard(password) {
  return request('/api/admin/dashboard', {
    headers: {
      'x-admin-password': password
    }
  });
}

export function updateInquiryStatus(id, status, password) {
  return request(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'x-admin-password': password
    },
    body: JSON.stringify({ status })
  });
}

export function updateOrderStatus(id, status, password) {
  return request(`/api/admin/orders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'x-admin-password': password
    },
    body: JSON.stringify({ status })
  });
}
