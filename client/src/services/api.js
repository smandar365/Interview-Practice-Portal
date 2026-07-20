import axios from 'axios';

// Create central axios instance
const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically add authorization token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to catch unauthorized access
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear credentials if token expired
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // If we are on dashboard or admin, redirect to login
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service Endpoints
export const authAPI = {
  login: async (credentials) => {
    const { data } = await API.post('/auth/login', credentials);
    return data;
  },
  register: async (userData) => {
    const { data } = await API.post('/auth/register', userData);
    return data;
  },
  getProfile: async () => {
    const { data } = await API.get('/auth/profile');
    return data;
  },
};

// Questions Service Endpoints
export const questionAPI = {
  getAll: async (params) => {
    const { data } = await API.get('/questions', { params });
    return data;
  },
  getRandom: async (category, limit = 5) => {
    const { data } = await API.get('/questions/random', {
      params: { category, limit },
    });
    return data;
  },
  getById: async (id) => {
    const { data } = await API.get(`/questions/${id}`);
    return data;
  },
  create: async (questionData) => {
    const { data } = await API.post('/questions', questionData);
    return data;
  },
  update: async (id, questionData) => {
    const { data } = await API.put(`/questions/${id}`, questionData);
    return data;
  },
  delete: async (id) => {
    const { data } = await API.delete(`/questions/${id}`);
    return data;
  },
};

// Results and Interviews Service Endpoints
export const resultAPI = {
  create: async (resultData) => {
    const { data } = await API.post('/results', resultData);
    return data;
  },
  getMyResults: async () => {
    const { data } = await API.get('/results/my-results');
    return data;
  },
  getAll: async () => {
    const { data } = await API.get('/results/all');
    return data;
  },
  saveInterview: async (interviewData) => {
    const { data } = await API.post('/results/interview', interviewData);
    return data;
  },
  getMyInterviews: async () => {
    const { data } = await API.get('/results/my-interviews');
    return data;
  },
  getInterviewById: async (id) => {
    const { data } = await API.get(`/results/interview/${id}`);
    return data;
  },
};

// Admin User Management Endpoints
export const userAPI = {
  getAll: async () => {
    const { data } = await API.get('/users');
    return data;
  },
  delete: async (id) => {
    const { data } = await API.delete(`/users/${id}`);
    return data;
  },
};

export default API;
