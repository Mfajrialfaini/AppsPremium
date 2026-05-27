import api from './api';
import type { AuthResponse, User } from '../types';

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    return res.data;
  },

  register: async (data: { name: string; email: string; password: string; phone?: string }): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  getProfile: async (): Promise<User> => {
    const res = await api.get<User>('/auth/profile');
    return res.data;
  },
};
