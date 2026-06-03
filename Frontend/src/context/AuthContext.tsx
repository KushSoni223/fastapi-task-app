import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ApiError, loginRequest, logoutRequest, registerRequest, type AuthResponse } from '../services/auth';
import type { User } from '../types';

type AuthContextValue = {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const setAuthFromResponse = useCallback((response: AuthResponse) => {
    setAccessToken(response.access_token);
    setUser({
      id: response.user.username,
      name: response.user.full_name,
      email: response.user.email,
    });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await loginRequest({ email, password });
      console.log('[Auth] Login response received:', response);
      setAuthFromResponse(response);
    },
    [setAuthFromResponse],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const username = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '') || 'user';
      const response = await registerRequest({
        username,
        full_name: name,
        email,
        password,
      });
      console.log('[Auth] Register response received:', response);
      setAuthFromResponse(response);
    },
    [setAuthFromResponse],
  );

  const logout = useCallback(async () => {
    if (accessToken) {
      try {
        await logoutRequest(accessToken);
        console.log('[Auth] Logout successful');
      } catch (error) {
        console.log('[Auth] Logout API failed:', error);
      }
    }
    setUser(null);
    setAccessToken(null);
  }, [accessToken]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: user !== null && accessToken !== null,
      login,
      signup,
      logout,
    }),
    [user, accessToken, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export { ApiError };
