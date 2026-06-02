import { createContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { STORAGE_KEYS } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }: any) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (storedToken && storedUser) {
      try {
        // Decode JWT for full user data (includes last_name, pan, etc.)
        const decoded = jwtDecode(storedToken);
        // Merge stored user with decoded token data for completeness
        const parsedUser = JSON.parse(storedUser);
        setUser({ ...decoded, ...parsedUser });
        setToken(storedToken);
      } catch {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback((userData, authToken) => {
    try {
      // Decode JWT to get full user data (last_name, pan, etc.)
      const decoded = jwtDecode(authToken);
      const fullUser = { ...decoded, ...userData };
      setUser(fullUser);
      setToken(authToken);
      localStorage.setItem(STORAGE_KEYS.TOKEN, authToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(fullUser));
    } catch {
      setUser(userData);
      setToken(authToken);
      localStorage.setItem(STORAGE_KEYS.TOKEN, authToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  }, []);

  const isAdmin = user?.role === 'admin';
  const isInvestor = user?.role === 'investor';
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAdmin,
        isInvestor,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
