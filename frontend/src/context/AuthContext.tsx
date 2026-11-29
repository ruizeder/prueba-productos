import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { fetchMeRequest, loginRequest } from '../api/auth';
import {
  clearAuthSession,
  getAccessToken,
  getStoredUser,
  setAuthSession,
} from '../api/client';
import type { Usuario } from '../types';
import { AuthContext } from './AuthContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => getStoredUser());
  const [loadingSession, setLoadingSession] = useState<boolean>(() => Boolean(getAccessToken()));

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
  }, []);

  useEffect(() => {
    const token = getAccessToken();

    if (!token) {
      return;
    }

    let active = true;

    fetchMeRequest()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          localStorage.setItem('auth_user', JSON.stringify(currentUser));
        }
      })
      .catch(() => {
        if (active) {
          clearAuthSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingSession(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
    };

    window.addEventListener('auth:expired', handleExpired);

    return () => {
      window.removeEventListener('auth:expired', handleExpired);
    };
  }, []);

  const login = useCallback(async (payload: import('../types').LoginPayload) => {
    const data = await loginRequest(payload);
    setAuthSession(data.access, data.refresh, data.user);
    setUser(data.user);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && getAccessToken()),
        loadingSession,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
