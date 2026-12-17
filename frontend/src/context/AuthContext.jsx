import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('voting_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('voting_token') || null);
  const [loading, setLoading] = useState(true);

  // Sync session on initial app mount
  useEffect(() => {
    const verifyUserSession = async () => {
      const savedToken = localStorage.getItem('voting_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/profile');
          if (res.data && res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('voting_user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          console.error('Session verification failed:', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyUserSession();
  }, []);

  // Login handler
  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.success) {
      const { token: newToken, user: userData } = response.data.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('voting_token', newToken);
      localStorage.setItem('voting_user', JSON.stringify(userData));
      return userData;
    }
    throw new Error(response.data.message || 'Login failed');
  };

  // Register handler
  const register = async (formData) => {
    const response = await api.post('/auth/register', formData);
    if (response.data.success) {
      const { token: newToken, user: userData } = response.data.data;
      setToken(newToken);
      setUser(userData);
      localStorage.setItem('voting_token', newToken);
      localStorage.setItem('voting_user', JSON.stringify(userData));
      return userData;
    }
    throw new Error(response.data.message || 'Registration failed');
  };

  // Logout handler
  const logout = () => {
    try {
      api.post('/auth/logout').catch(() => {});
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('voting_token');
      localStorage.removeItem('voting_user');
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'ADMIN',
    isVoter: user?.role === 'VOTER'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
