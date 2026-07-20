import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CurrentUser } from '../types/api';

interface AuthState {
  user: CurrentUser | null;
  token: string | null;
  mustChangePassword: boolean;
  isAuthenticated: boolean;
  authReady: boolean;
  setToken: (token: string, mustChangePassword?: boolean) => void;
  setAuth: (user: CurrentUser, token: string, mustChangePassword?: boolean) => void;
  setUser: (user: CurrentUser) => void;
  setAuthReady: (ready: boolean) => void;
  clearAuth: () => void;
  logout: () => void;
  updateUser: (user: Partial<CurrentUser>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      mustChangePassword: false,
      isAuthenticated: false,
      authReady: false,
      setToken: (token, mustChangePassword = false) =>
        set({ token, mustChangePassword, isAuthenticated: true }),
      setAuth: (user, token, mustChangePassword = Boolean(user.mustChangePassword)) =>
        set({ user, token, mustChangePassword, isAuthenticated: true, authReady: true }),
      setUser: (user) =>
        set((state) => ({
          user,
          mustChangePassword: Boolean(user.mustChangePassword ?? state.mustChangePassword),
          isAuthenticated: Boolean(state.token),
          authReady: true,
        })),
      setAuthReady: (authReady) => set({ authReady }),
      clearAuth: () => set({ user: null, token: null, mustChangePassword: false, isAuthenticated: false, authReady: true }),
      logout: () => set({ user: null, token: null, mustChangePassword: false, isAuthenticated: false, authReady: true }),
      updateUser: (partial) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
          mustChangePassword: Boolean(partial.mustChangePassword ?? state.mustChangePassword),
        })),
    }),
    {
      name: 'ivedi-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        mustChangePassword: state.mustChangePassword,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setAuthReady(false);
      },
    }
  )
);
