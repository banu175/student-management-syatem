import axios from 'axios';
import {
  saveProjectsToOfflineCache,
  getProjectsFromOfflineCache,
  saveStatsToOfflineCache,
  getStatsFromOfflineCache,
} from './offlineStorage';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Offline synchronization fallback
api.interceptors.response.use(
  (response) => {
    // If successful projects list request, update offline cache
    if (response.config.method === 'get' && response.config.url.startsWith('/projects')) {
      if (response.data && response.data.projects) {
        saveProjectsToOfflineCache(response.data.projects);
      }
    }
    // If successful dashboard stats request, update offline cache
    if (response.config.method === 'get' && response.config.url.startsWith('/dashboard/stats')) {
      if (response.data) {
        saveStatsToOfflineCache(response.data);
      }
    }
    return response;
  },
  (error) => {
    // If network offline or connection failed
    const isNetworkError = !error.response || error.code === 'ERR_NETWORK' || !navigator.onLine;

    if (isNetworkError && error.config && error.config.method === 'get') {
      if (error.config.url.startsWith('/projects')) {
        const cached = getProjectsFromOfflineCache();
        if (cached && cached.data) {
          console.warn('⚡ [PWA] Serving projects from offline synchronized storage');
          return Promise.resolve({
            data: {
              success: true,
              count: cached.data.length,
              projects: cached.data,
              isOfflineCache: true,
              cachedAt: cached.timestamp,
            },
          });
        }
      }

      if (error.config.url.startsWith('/dashboard/stats')) {
        const cached = getStatsFromOfflineCache();
        if (cached && cached.data) {
          console.warn('⚡ [PWA] Serving dashboard stats from offline storage');
          return Promise.resolve({
            data: {
              ...cached.data,
              isOfflineCache: true,
              cachedAt: cached.timestamp,
            },
          });
        }
      }
    }

    // 401 Unauthorized token expiry handler
    if (error.response && error.response.status === 401) {
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
