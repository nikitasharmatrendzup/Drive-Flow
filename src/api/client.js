const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'driveflow_token';

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const clearAuthToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const normalizeVehicle = (v) => {
  if (!v) return null;
  return {
    ...v,
    id: v._id || v.id,
  };
};

export const normalizeBooking = (b) => {
  if (!b) return null;
  const vehicleObj = typeof b.vehicle === 'object' && b.vehicle !== null ? normalizeVehicle(b.vehicle) : null;
  return {
    ...b,
    id: b._id || b.id,
    vehicle: vehicleObj || b.vehicle,
    vehicleId: vehicleObj ? vehicleObj.id : b.vehicleId || b.vehicle,
  };
};

export const apiRequest = async (path, options = {}) => {
  const { method = 'GET', body, headers = {}, skipAuth = false } = options;
  const token = skipAuth ? null : getAuthToken();

  const reqHeaders = { ...headers };
  if (body !== undefined && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined && !(body instanceof FormData) ? JSON.stringify(body) : body,
    });
  } catch {
    throw new Error('Unable to reach DriveFlow server. Please check that the API is running.');
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    if (response.status === 401 && !skipAuth && token) {
      window.dispatchEvent(new CustomEvent('driveflow:unauthorized'));
    }
    throw error;
  }

  return data;
};

export const authApi = {
  register: (payload) => apiRequest('/api/auth/register', { method: 'POST', body: payload, skipAuth: true }),
  login: (payload) => apiRequest('/api/auth/login', { method: 'POST', body: payload, skipAuth: true }),
  adminLogin: (payload) => apiRequest('/api/auth/admin/login', { method: 'POST', body: payload, skipAuth: true }),
  getMe: () => apiRequest('/api/auth/me'),
  updateProfile: (payload) => apiRequest('/api/auth/profile', { method: 'PUT', body: payload }),
  changePassword: (payload) => apiRequest('/api/auth/change-password', { method: 'PUT', body: payload }),
};

export const vehiclesApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.set(key, Array.isArray(val) ? val.join(',') : String(val));
      }
    });
    const qs = query.toString();
    return apiRequest(`/api/vehicles${qs ? `?${qs}` : ''}`);
  },
  listAdmin: () => apiRequest('/api/vehicles/admin/all'),
  getById: (id) => apiRequest(`/api/vehicles/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest('/api/vehicles', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/api/vehicles/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/api/vehicles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const bookingsApi = {
  checkAvailability: (payload) => apiRequest('/api/bookings/check-availability', { method: 'POST', body: payload }),
  create: (payload) => apiRequest('/api/bookings', { method: 'POST', body: payload }),
  getMy: () => apiRequest('/api/bookings/my'),
  getById: (id) => apiRequest(`/api/bookings/${encodeURIComponent(id)}`),
  cancel: (id) => apiRequest(`/api/bookings/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' }),
  listAdmin: (status) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/api/bookings${qs}`);
  },
  updateStatus: (id, status) => apiRequest(`/api/bookings/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
};

export const couponsApi = {
  validate: (payload) => apiRequest('/api/coupons/validate', { method: 'POST', body: payload }),
  listAdmin: () => apiRequest('/api/coupons'),
  create: (payload) => apiRequest('/api/coupons', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/api/coupons/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/api/coupons/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const reviewsApi = {
  getByVehicle: (vehicleId) => apiRequest(`/api/reviews/vehicle/${encodeURIComponent(vehicleId)}`),
  create: (payload) => apiRequest('/api/reviews', { method: 'POST', body: payload }),
  remove: (id) => apiRequest(`/api/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const contactApi = {
  submit: (payload) => apiRequest('/api/contact', { method: 'POST', body: payload, skipAuth: true }),
  listAdmin: (status) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/api/contact${qs}`);
  },
  updateStatus: (id, payload) => apiRequest(`/api/contact/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
};

export const customersApi = {
  listAdmin: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/api/customers${qs ? `?${qs}` : ''}`);
  },
  updateStatus: (id, status) => apiRequest(`/api/customers/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
};

export const settingsApi = {
  get: () => apiRequest('/api/settings'),
  update: (payload) => apiRequest('/api/settings', { method: 'PUT', body: payload }),
  getDashboardStats: () => apiRequest('/api/admin/stats'),
};
