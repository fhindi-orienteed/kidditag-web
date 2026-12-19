import axios from 'axios';

// On port 8080 (Docker Nginx), always use relative /api path so Nginx reverse-proxies directly to Docker API
const API_BASE_URL = typeof window !== 'undefined' && window.location.port === '8080'
  ? '/api'
  : (import.meta.env.VITE_API_BASE_URL ||
    (typeof window !== 'undefined' && window.location.hostname.endsWith('kidditag.app')
      ? 'https://api.kidditag.app/api'
      : '/api'));

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error message handling and auto-cleanup of expired tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const responseMsg = String(error.response?.data?.message || '').toLowerCase();
    const requestUrl = String(error.config?.url || '');
    const isAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/forgot-password') ||
      requestUrl.includes('/auth/reset-password') ||
      requestUrl.includes('/auth/verify');

    const isTokenFailure =
      !isAuthRequest &&
      (status === 401 || (status === 403 && responseMsg.includes('token')));

    if (isTokenFailure) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('kidditag:session-expired'));
      }
    }

    const message = error.response?.data?.message || error.message || 'Network request failed';
    const enrichedError: any = new Error(message);
    enrichedError.status = status;
    enrichedError.code = error.response?.data?.code;
    enrichedError.response = error.response;
    return Promise.reject(enrichedError);
  }
);

export default api;
