'use client';

import { useRouter } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Role } from '@/constants/roles';
import { api } from '@/lib/api';
import { tokenStorage } from '@/lib/tokenStorage';
import { LoginPayload, RegisterPayload } from '@/types/api';

type AuthContextValue = {
  isAuthenticated: boolean;
  roles: Role[];
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const token = tokenStorage.getAccess();
    setAuthenticated(Boolean(token));
    setRoles(tokenStorage.getRoles());
    setLoading(false);
  }, []);

  const login = async (payload: LoginPayload) => {
    const result = await api.login(payload);
    tokenStorage.set(result.accessToken, result.refreshToken, result.roles);
    setRoles(result.roles);
    setAuthenticated(true);
    router.push('/dashboard');
  };

  const register = async (payload: RegisterPayload) => {
    const result = await api.register(payload);
    tokenStorage.set(result.accessToken, result.refreshToken, result.roles);
    setRoles(result.roles);
    setAuthenticated(true);
    router.push('/dashboard');
  };

  const logout = () => {
    tokenStorage.clear();
    setRoles([]);
    setAuthenticated(false);
    router.push('/login');
  };

  const value = useMemo(
    () => ({ isAuthenticated, roles, loading, login, register, logout }),
    [isAuthenticated, roles, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
