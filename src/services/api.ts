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
    if (
      error.response?.status === 401 ||
      (error.response?.status === 403 && error.response?.data?.message?.toLowerCase().includes('token'))
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    const message = error.response?.data?.message || error.message || 'Network request failed';
    return Promise.reject(new Error(message));
  }
);

export default api;
