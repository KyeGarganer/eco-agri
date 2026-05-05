// src/services/api.js
// Central Axios instance. Automatically attaches the JWT token to every request.
// All API calls across the app should import from this file.

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the stored token before every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eco_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
};

// ── Lessons ───────────────────────────────────────────────────────────────────
export const lessonsAPI = {
  getAll: () => api.get('/lessons'),
  getById: (id) => api.get(`/lessons/${id}`),
  create: (data) => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
};

// ── Quizzes ───────────────────────────────────────────────────────────────────
export const quizzesAPI = {
  getAll: () => api.get('/quizzes'),
  getByLesson: (lessonId) => api.get(`/quizzes/lesson/${lessonId}`),
  create: (data) => api.post('/quizzes', data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  delete: (id) => api.delete(`/quizzes/${id}`),
};

// ── Scores ────────────────────────────────────────────────────────────────────
export const scoresAPI = {
  submit: (data) => api.post('/scores/submit', data),
  getMy: () => api.get('/scores/my'),
  getAll: () => api.get('/scores/all'),
};

export default api;
