import axios from 'axios';

// Use relative URL to work with Vite proxy, or use env variable if set
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const goalsAPI = {
  getAll: () => api.get('/goals'),
  getById: (id) => api.get(`/goals/${id}`),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  delete: (id) => api.delete(`/goals/${id}`),
  getKPIs: (id) => api.get(`/goals/${id}/kpis`)
};

export const kpisAPI = {
  getAll: () => api.get('/kpis'),
  getById: (id) => api.get(`/kpis/${id}`),
  create: (data) => api.post('/kpis', data),
  update: (id, data) => api.put(`/kpis/${id}`, data),
  delete: (id) => api.delete(`/kpis/${id}`)
};

export const votesAPI = {
  submit: (data) => api.post('/votes', data),
  getStats: () => api.get('/votes/stats')
};

export default api;
