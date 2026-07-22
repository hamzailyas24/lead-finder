import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lf_token');
      localStorage.removeItem('lf_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ---- Endpoint helpers ----
export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
};

export const searchApi = {
  run: (payload) => api.post('/search', payload).then((r) => r.data.data),
  recent: () => api.get('/search/recent').then((r) => r.data.data),
  results: (searchId, params) => api.get(`/search/${searchId}/results`, { params }).then((r) => r.data.data),
};

export const businessApi = {
  get: (id) => api.get(`/business/${id}`).then((r) => r.data.data),
};

export const savedLeadApi = {
  save: (payload) => api.post('/save', payload).then((r) => r.data.data),
  list: (status) => api.get('/save', { params: { status } }).then((r) => r.data.data),
  updateStatus: (id, status) => api.patch(`/save/${id}/status`, { status }).then((r) => r.data.data),
  remove: (id) => api.delete(`/save/${id}`),
  addNote: (id, content) => api.post(`/save/${id}/notes`, { content }).then((r) => r.data.data),
  listNotes: (id) => api.get(`/save/${id}/notes`).then((r) => r.data.data),
};

export const exportApi = {
  create: (payload) => api.post('/export', payload, { responseType: 'blob' }),
  history: () => api.get('/export/history').then((r) => r.data.data),
};

export const dashboardApi = {
  get: () => api.get('/dashboard').then((r) => r.data.data),
};

export const outreachApi = {
  create: (payload) => api.post('/outreach', payload).then((r) => r.data.data),
  list: (businessId) => api.get(`/outreach/${businessId}`).then((r) => r.data.data),
};
