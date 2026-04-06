import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('streakly_token'));

  const loadUser = useCallback(async () => {
    const storedToken = localStorage.getItem('streakly_token');
    if (!storedToken) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.getMe();
      if (data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.warn('[Auth] Failed to load user:', err.response?.status || err.message);
      // Only clear auth state on 401/403 — NOT on network errors
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('streakly_token');
        localStorage.removeItem('streakly_user');
        setToken(null);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = (userData, authToken) => {
    localStorage.setItem('streakly_token', authToken);
    localStorage.setItem('streakly_user', JSON.stringify(userData));
    setToken(authToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('streakly_token');
    localStorage.removeItem('streakly_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, loadUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
