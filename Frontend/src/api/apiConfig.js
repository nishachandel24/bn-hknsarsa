import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').trim().replace(/\/+$/, '');
const normalizedBase = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;
const API_URL = import.meta.env.DEV ? '/api' : normalizedBase;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
