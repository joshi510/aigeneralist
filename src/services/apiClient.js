import axios from 'axios';

function normalizeApiBaseUrl(raw) {
  const fallback = 'http://localhost:8000/api/v1';
  if (!raw) return fallback;
  let url = String(raw).trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  if (!url.endsWith('/api/v1')) {
    url = `${url}/api/v1`;
  }
  return url;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let sessionExpiredHandler = null;

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

let customerRefreshPromise = null;
let adminRefreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const url = originalRequest?.url || '';

    const isAuthEndpoint =
      url.includes('/auth/customer/login') ||
      url.includes('/auth/customer/register') ||
      url.includes('/auth/customer/refresh') ||
      url.includes('/auth/customer/me') ||
      url.includes('/auth/admin/login') ||
      url.includes('/auth/admin/refresh') ||
      url.includes('/auth/admin/me');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      const isAdminScope =
        originalRequest.authScope === 'admin' || url.startsWith('/admin');

      try {
        if (isAdminScope) {
          if (!adminRefreshPromise) {
            adminRefreshPromise = axios
              .post(`${API_BASE_URL}/auth/admin/refresh`, {}, { withCredentials: true })
              .finally(() => {
                adminRefreshPromise = null;
              });
          }
          await adminRefreshPromise;
        } else {
          if (!customerRefreshPromise) {
            customerRefreshPromise = axios
              .post(`${API_BASE_URL}/auth/customer/refresh`, {}, { withCredentials: true })
              .finally(() => {
                customerRefreshPromise = null;
              });
          }
          await customerRefreshPromise;
        }
        return apiClient(originalRequest);
      } catch {
        if (sessionExpiredHandler) {
          sessionExpiredHandler(isAdminScope ? 'admin' : 'customer');
        }
        return Promise.reject(new Error('Session expired. Please sign in again.'));
      }
    }

    const message =
      error?.response?.data?.detail ||
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
