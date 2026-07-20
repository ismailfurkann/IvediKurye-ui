import { useEffect } from 'react';
import { authApi } from '../api/auth';
import { useAuthStore } from '../stores/authStore';

export function useAuth() {
  const store = useAuthStore();
  const { token, user, authReady, setAuthReady, setUser, clearAuth } = store;

  useEffect(() => {
    if (!token) {
      setAuthReady(true);
      return;
    }

    if (user && authReady) return;

    let mounted = true;
    authApi
      .me()
      .then((user) => {
        if (mounted) setUser(user);
      })
      .catch(() => {
        if (mounted) clearAuth();
      });

    return () => {
      mounted = false;
    };
  }, [token, user, authReady, setAuthReady, setUser, clearAuth]);

  return store;
}
