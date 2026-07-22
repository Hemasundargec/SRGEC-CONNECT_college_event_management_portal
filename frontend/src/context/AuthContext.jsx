import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const userData = await api.get('/api/auth/profile');
        setUser(userData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('token', res.token);
      setUser(res);
      showToast(`Welcome back, ${res.name}!`, 'success');
      return res;
    } catch (error) {
      showToast(error.message || 'Login failed. Invalid credentials.', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (signUpData) => {
    try {
      setLoading(true);
      const res = await api.post('/api/auth/register', signUpData);
      localStorage.setItem('token', res.token);
      setUser(res);
      showToast('Registration successful! Welcome to CampusConnect.', 'success');
      return res;
    } catch (error) {
      showToast(error.message || 'Registration failed.', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    showToast('Logged out successfully.', 'info');
  };

  const updateProfile = async (profileData) => {
    try {
      const updatedUser = await api.put('/api/auth/profile', profileData);
      setUser(prev => ({ ...prev, ...updatedUser }));
      showToast('Profile updated successfully.', 'success');
      return updatedUser;
    } catch (error) {
      showToast(error.message || 'Failed to update profile.', 'error');
      throw error;
    }
  };

  const saveFavoriteEvent = async (eventId) => {
    if (!user) {
      showToast('Please login to save events.', 'warning');
      return false;
    }
    try {
      const res = await api.post(`/api/events/${eventId}/save`);
      setUser(prev => ({
        ...prev,
        savedEvents: res.savedEvents
      }));
      showToast(res.message, 'success');
      return true;
    } catch (error) {
      showToast('Failed to save event.', 'error');
      return false;
    }
  };

  const refreshUser = async () => {
    await fetchProfile();
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateProfile,
    saveFavoriteEvent,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
