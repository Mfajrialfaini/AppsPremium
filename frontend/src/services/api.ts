import axios from 'axios';
import { globalToast } from '../components/ui/Toast';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('appvault_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors and notifications
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.message || 'Terjadi kesalahan pada server.';

      if (status === 401) {
        globalToast({
          variant: 'error',
          title: 'Sesi Berakhir',
          description: 'Sesi Anda telah berakhir, silakan login kembali.',
        });
        localStorage.removeItem('appvault_token');
        localStorage.removeItem('appvault_user');
        
        // Redirect if not already on login page
        if (window.location.pathname !== '/login') {
          setTimeout(() => {
            window.location.href = '/login';
          }, 1500);
        }
      } else if (status === 403) {
        globalToast({
          variant: 'error',
          title: 'Akses Ditolak',
          description: 'Anda tidak memiliki akses untuk melakukan tindakan ini.',
        });
      } else if (status >= 500) {
        globalToast({
          variant: 'error',
          title: 'Kesalahan Server',
          description: errorMessage,
        });
      } else {
        // Other errors (400, 404, etc.) can be handled by the caller,
        // or we could show a toast here as well, but usually it's better handled per request.
      }
    } else if (error.request) {
      globalToast({
        variant: 'error',
        title: 'Koneksi Gagal',
        description: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      });
    }

    return Promise.reject(error);
  }
);

export default api;
