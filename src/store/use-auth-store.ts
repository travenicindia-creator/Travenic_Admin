import { create } from 'zustand';
import api from '@/services/api';

interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'TRAVELER' | 'ADMIN';
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (userData: User, token: string) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: (userData, token) => {
    localStorage.setItem('auth_token', token);
    set({ user: userData, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    localStorage.removeItem('auth_token');
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/users/me');
      if (response.data.user.role !== 'ADMIN') {
        throw new Error('Not an admin');
      }
      set({ 
        user: response.data.user, 
        isAuthenticated: true, 
        isLoading: false 
      });
    } catch (error) {
      localStorage.removeItem('auth_token');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
