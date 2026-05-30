import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({ baseURL });

const TOKEN_KEY = 'afriquote_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Attach bearer token to every request.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap the { success, data } envelope and normalise errors.
api.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    // Auto-logout on 401 (except during the login attempt itself).
    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      tokenStore.clear();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    }
    return Promise.reject({
      status,
      message: payload?.error || error.message || 'Request failed',
      details: payload?.details || null,
    });
  }
);

export default api;
