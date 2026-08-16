/**
 * NEXORA Enterprise — Centralized API Client Service
 * Enforces memory-only Access Token storage and HttpOnly Refresh Cookie transportation.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// In-Memory Access Token Storage (Never persisted to localStorage / sessionStorage)
let inMemoryAccessToken = null;
let isRefreshing = false;
let refreshSubscribers = [];

export function setAccessToken(token) {
  inMemoryAccessToken = token;
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function clearAccessToken() {
  inMemoryAccessToken = null;
}

function onRefreshed(token) {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

/**
 * Base Fetch Wrapper with Header Injection and Auto-Refresh Interceptor
 */
export async function fetchApi(endpoint, options = {}, isRetry = false) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  // Attach Memory-Only Bearer Token if present
  if (inMemoryAccessToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // Ensures HttpOnly refreshToken cookie is automatically transmitted
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));

    // Auto-refresh token interception on 401 Unauthorized (unless it's already a login/refresh request)
    if (res.status === 401 && !isRetry && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh') && !endpoint.includes('/auth/register')) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include'
          });
          const refreshData = await refreshRes.json();

          if (refreshRes.ok && refreshData.success && refreshData.data?.accessToken) {
            const newToken = refreshData.data.accessToken;
            setAccessToken(newToken);
            isRefreshing = false;
            onRefreshed(newToken);

            // Replay original request
            return fetchApi(endpoint, options, true);
          } else {
            clearAccessToken();
            isRefreshing = false;
            return data;
          }
        } catch (e) {
          clearAccessToken();
          isRefreshing = false;
          return data;
        }
      } else {
        // Queue parallel requests until refresh completes
        return new Promise((resolve) => {
          addRefreshSubscriber((newToken) => {
            if (newToken) {
              resolve(fetchApi(endpoint, options, true));
            } else {
              resolve(data);
            }
          });
        });
      }
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Network connection error. Is the backend server running?',
      errorCode: 'NETWORK_ERROR',
    };
  }
}

export const ApiService = {
  health: {
    check: () => fetchApi('/health'),
    ping: () => fetchApi('/health/ping'),
  },

  auth: {
    register: (data) => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    refresh: () => fetchApi('/auth/refresh', { method: 'POST' }),
    logout: () => fetchApi('/auth/logout', { method: 'POST' }),
    getMe: () => fetchApi('/auth/me'),
    changePassword: (data) => fetchApi('/auth/change-password', { method: 'POST', body: JSON.stringify(data) }),
    verifyEmail: (token) => fetchApi('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
    forgotPassword: (email) => fetchApi('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (data) => fetchApi('/auth/reset-password', { method: 'POST', body: JSON.stringify(data) }),
  },

  users: {
    getProfile: () => fetchApi('/users/me'),
    updateProfile: (data) => fetchApi('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
    getAddresses: () => fetchApi('/users/me/addresses'),
    createAddress: (data) => fetchApi('/users/me/addresses', { method: 'POST', body: JSON.stringify(data) }),
    updateAddress: (id, data) => fetchApi(`/users/me/addresses/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteAddress: (id) => fetchApi(`/users/me/addresses/${id}`, { method: 'DELETE' }),
    setDefaultAddress: (id) => fetchApi(`/users/me/addresses/${id}/default`, { method: 'POST' }),
  },

  products: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchApi(`/products${query ? `?${query}` : ''}`);
    },
    getFeatured: (limit = 8) => fetchApi(`/products/featured?limit=${limit}`),
    getBySlug: (slug) => fetchApi(`/products/${slug}`),
    create: (data) => fetchApi('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchApi(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchApi(`/products/${id}`, { method: 'DELETE' }),
  },

  categories: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchApi(`/categories${query ? `?${query}` : ''}`);
    },
    getBySlug: (slug) => fetchApi(`/categories/${slug}`),
    create: (data) => fetchApi('/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchApi(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchApi(`/categories/${id}`, { method: 'DELETE' }),
  },

  brands: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchApi(`/brands${query ? `?${query}` : ''}`);
    },
    getBySlug: (slug) => fetchApi(`/brands/${slug}`),
    create: (data) => fetchApi('/brands', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchApi(`/brands/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id) => fetchApi(`/brands/${id}`, { method: 'DELETE' }),
  },

  uploads: {
    image: async (formData) => {
      const headers = {};
      const token = getAccessToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE_URL}/uploads/image`, {
        method: 'POST',
        headers,
        body: formData,
        credentials: 'include'
      });
      return await res.json();
    },
    images: async (formData) => {
      const headers = {};
      const token = getAccessToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE_URL}/uploads/images`, {
        method: 'POST',
        headers,
        body: formData,
        credentials: 'include'
      });
      return await res.json();
    }
  },

  orders: {
    list: () => fetchApi('/orders'),
    getById: (id) => fetchApi(`/orders/${id}`),
    create: (data) => fetchApi('/orders', { method: 'POST', body: JSON.stringify(data) }),
  },

  payments: {
    createSession: (data) => fetchApi('/payments/checkout-session', { method: 'POST', body: JSON.stringify(data) }),
    verifySession: (sessionId) => fetchApi(`/payments/verify-session/${sessionId}`),
  },

  admin: {
    getDashboardStats: () => fetchApi('/admin/dashboard-stats'),
    getOrders: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchApi(`/admin/orders${query ? `?${query}` : ''}`);
    },
    updateOrderStatus: (id, status) => fetchApi(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    getUsers: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchApi(`/admin/users${query ? `?${query}` : ''}`);
    },
    getAuditLogs: () => fetchApi('/admin/audit-logs'),
  }
};
