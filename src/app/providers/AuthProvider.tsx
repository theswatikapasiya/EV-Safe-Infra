import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
  authService,
  type AuthUserSummary,
} from '@/services/auth/auth.service';
import { tokenStore } from '@/services/auth/tokenStore';

export type AuthSessionStatus =
  | 'unauthenticated'
  | 'authenticated'
  | 'loading';

export interface AuthContextValue {
  status: AuthSessionStatus;
  user: AuthUserSummary | null;
  isAuthenticated: boolean;
  setAuthenticatedUser: (user: AuthUserSummary) => void;
  logout: () => Promise<void>;
  clearSession: () => void;
}

export const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = React.useState<AuthSessionStatus>(() =>
    tokenStore.getAccessToken() ? 'loading' : 'unauthenticated',
  );
  const [user, setUser] = React.useState<AuthUserSummary | null>(null);

  const clearSession = React.useCallback(() => {
    tokenStore.clearAccessToken();
    setUser(null);
    setStatus('unauthenticated');
    queryClient.clear();
  }, [queryClient]);

  const setAuthenticatedUser = React.useCallback((nextUser: AuthUserSummary) => {
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const logout = React.useCallback(async () => {
    await authService.logout();
    setUser(null);
    setStatus('unauthenticated');
    queryClient.clear();
  }, [queryClient]);

  React.useEffect(() => {
    const unsubscribe = tokenStore.onUnauthorized(() => {
      setUser(null);
      setStatus('unauthenticated');
      queryClient.clear();
    });
    return unsubscribe;
  }, [queryClient]);

  React.useEffect(() => {
    const token = tokenStore.getAccessToken();
    if (!token) {
      setStatus('unauthenticated');
      return;
    }

    let cancelled = false;
    authService
      .getCurrentUser()
      .then((me) => {
        if (!cancelled) {
          setUser(me);
          setStatus('authenticated');
        }
      })
      .catch(() => {
        if (!cancelled) {
          tokenStore.clearAccessToken();
          setUser(null);
          setStatus('unauthenticated');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      isAuthenticated: status === 'authenticated' && user !== null,
      setAuthenticatedUser,
      logout,
      clearSession,
    }),
    [status, user, setAuthenticatedUser, logout, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
