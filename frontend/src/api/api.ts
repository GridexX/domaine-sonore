import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

console.log('API URL:', API_URL);
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.message);
    
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - server might be slow');
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('admin-token');
      // Use relative path without protocol/host to avoid port issues
      if (typeof window !== 'undefined') {
        window.location.pathname = '/admin';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
