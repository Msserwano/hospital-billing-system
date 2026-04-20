import axios from 'axios';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

// Configure NProgress
NProgress.configure({ showSpinner: false, speed: 400, minimum: 0.2 });

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial for sending cookies
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      NProgress.start();
    }
    return config;
  },
  (error) => {
    if (typeof window !== 'undefined') {
      NProgress.done();
    }
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    if (typeof window !== 'undefined') {
      NProgress.done();
    }
    return response;
  },
  (error) => {
    if (typeof window !== 'undefined') {
      NProgress.done();
    }

    // Handle session expiration or permission denied
    if (error.response) {
      if (error.response.status === 401) {
        // Unauthorized - Redirect to login if not already there
        if (!window.location.pathname.startsWith('/login')) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          window.location.href = '/login?session_expired=true';
        }
      } else if (error.response.status === 403) {
        // Forbidden - Log error or show a specific message
        console.error('Access Denied: You do not have permission for this action.');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
