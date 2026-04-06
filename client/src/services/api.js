import axios from 'axios';

// Force production build to always use Render URL, bypassing potentially stale/wrong Vercel env vars
const API_URL = import.meta.env.MODE === 'production' 
  ? 'https://streakly-2gfe.onrender.com' 
  : 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('streakly_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — but only redirect for non-auth API calls
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const url = err.config?.url || '';
      // Don't auto-redirect for login/signup/verify — let components handle it
      const isAuthEndpoint = url.includes('/api/auth/login') || url.includes('/api/auth/signup') || url.includes('/api/auth/verify');
      if (!isAuthEndpoint) {
        localStorage.removeItem('streakly_token');
        localStorage.removeItem('streakly_user');
        // Only redirect if we're not already on login page
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/api/auth/signup', data),
  verifyOTP: (data) => api.post('/api/auth/verify-otp', data),
  resendOTP: (data) => api.post('/api/auth/resend-otp', data),
  login: (data) => api.post('/api/auth/login', data),
  getMe: () => api.get('/api/auth/me'),
  forgotPassword: (data) => api.post('/api/auth/forgot-password', data),
  resetPassword: (data) => api.post('/api/auth/reset-password', data),
};

// ─── Tasks ─────────────────────────────────────────────────────────────────────
export const tasksAPI = {
  getAll: (params) => api.get('/api/tasks', { params }),
  create: (data) => api.post('/api/tasks', data),
  update: (id, data) => api.put(`/api/tasks/${id}`, data),
  delete: (id) => api.delete(`/api/tasks/${id}`),
  lock: (data) => api.put('/api/tasks/lock', data),
};

// ─── Goals ─────────────────────────────────────────────────────────────────────
export const goalsAPI = {
  getAll: (params) => api.get('/api/goals', { params }),
  create: (data) => api.post('/api/goals', data),
  update: (id, data) => api.put(`/api/goals/${id}`, data),
  delete: (id) => api.delete(`/api/goals/${id}`),
};

// ─── Progress ──────────────────────────────────────────────────────────────────
export const progressAPI = {
  get: (params) => api.get('/api/progress', { params }),
  getCalendar: (params) => api.get('/api/progress/calendar', { params }),
};

// ─── Rewards ───────────────────────────────────────────────────────────────────
export const rewardsAPI = {
  getAll: () => api.get('/api/rewards'),
  solve: (id, data) => api.post(`/api/rewards/${id}/solve`, data),
};

export default api;
