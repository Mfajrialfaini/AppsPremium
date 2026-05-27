import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, AuthState, AuthResponse } from '../types';
import { authService } from '../services/auth.service';

// Simple auth store using React state
// Will be enhanced later with proper API integration

const AUTH_TOKEN_KEY = 'appvault_token';
const AUTH_USER_KEY = 'appvault_user';

function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem(AUTH_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function useAuthState(): AuthState {
  const [user, setUserState] = useState<User | null>(getStoredUser);
  const [token, setToken] = useState<string | null>(getStoredToken);
  const [isLoading, setIsLoading] = useState(false);

  const isAuthenticated = !!user && !!token;

  const setUser = useCallback((newUser: User) => {
    setUserState(newUser);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const data: AuthResponse = await authService.login(email, password);
      setUserState(data.user);
      setToken(data.access_token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
      localStorage.setItem(AUTH_TOKEN_KEY, data.access_token);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string; confirmPassword: string; phone?: string }) => {
    setIsLoading(true);
    try {
      const authData: AuthResponse = await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
      });

      setUserState(authData.user);
      setToken(authData.access_token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authData.user));
      localStorage.setItem(AUTH_TOKEN_KEY, authData.access_token);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setToken(null);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }, []);

  useEffect(() => {
    // Validate token on mount
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();
    if (storedToken && storedUser) {
      setUserState(storedUser);
      setToken(storedToken);
    }
  }, []);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    setUser,
  };
}

export interface AuthContextType extends AuthState {}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuthState();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
