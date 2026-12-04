import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { authApi, clearAuthToken, getAuthToken, setAuthToken } from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearAuthToken();
    localStorage.removeItem('driveflow_user');
    setUser(null);
  }, []);

  useEffect(() => {
    // Clean up legacy mock storage key if present
    localStorage.removeItem('driveflow_user');

    const initAuth = async () => {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.getMe();
        setUser(res.user);
      } catch {
        clearAuthToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('driveflow:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('driveflow:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const adminLogin = async (email, password) => {
    const res = await authApi.adminLogin({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (name, email, password, phone = '', driverLicense = '') => {
    const res = await authApi.register({ name, email, password, phone, driverLicense });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const updateProfile = async (data) => {
    const res = await authApi.updateProfile(data);
    setUser(res.user);
    return res.user;
  };

  const changePassword = async (currentPassword, newPassword) => {
    return authApi.changePassword({ currentPassword, newPassword });
  };

  const value = {
    user,
    loading,
    login,
    adminLogin,
    register,
    logout,
    updateProfile,
    changePassword,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
