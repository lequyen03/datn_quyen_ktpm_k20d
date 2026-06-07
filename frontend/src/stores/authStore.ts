// stores/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState, User } from '@/types/auth';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      access_token: null,
      setAuth: (user: User, token: string) => set({ access_token: token, user }),
      logout: () => {
        set({ user: null, access_token: null });
        localStorage.removeItem('access_token');
      },
      hasPermission: (permission: string) => {
        const user = get().user;
        return user?.permissions?.includes(permission) || false;
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);