'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ApiService, setAccessToken, clearAccessToken } from '../services/api';
import { useNotification } from './NotificationContext';

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
  changePassword: async () => {},
  refreshUser: async () => {},
  addresses: [],
  loadAddresses: async () => {},
  addAddress: async () => {},
  editAddress: async () => {},
  removeAddress: async () => {},
  makeDefaultAddress: async () => {}
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const { showNotification } = useNotification();

  // Load user's saved addresses
  const loadAddresses = useCallback(async () => {
    try {
      const res = await ApiService.users.getAddresses();
      if (res.success && res.data?.addresses) {
        setAddresses(res.data.addresses);
      }
    } catch (e) {
      console.warn('[AuthContext]: Failed to load addresses');
    }
  }, []);

  // Startup Session Restoration Probe
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        // Probe HttpOnly refresh token cookie on startup
        const refreshRes = await ApiService.auth.refresh();
        if (refreshRes.success && refreshRes.data?.accessToken) {
          setAccessToken(refreshRes.data.accessToken);

          // Get fresh user profile
          const meRes = await ApiService.auth.getMe();
          if (isMounted && meRes.success && meRes.data?.user) {
            setUser(meRes.data.user);
            await loadAddresses();
          }
        } else {
          clearAccessToken();
          if (isMounted) setUser(null);
        }
      } catch (e) {
        clearAccessToken();
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [loadAddresses]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await ApiService.auth.login({ email, password });
      if (res.success && res.data) {
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        await loadAddresses();
        showNotification({
          type: 'success',
          title: 'Welcome Back',
          message: `Signed in as ${res.data.user.firstName || res.data.user.email}`
        });
        return { success: true };
      } else {
        return {
          success: false,
          message: res.message || 'Authentication failed. Please check your credentials.'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred during sign in.'
      };
    }
  };

  // Register handler
  const register = async (formData) => {
    try {
      const res = await ApiService.auth.register(formData);
      if (res.success && res.data) {
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        showNotification({
          type: 'success',
          title: 'Account Created',
          message: `Welcome to NEXORA, ${res.data.user.firstName}!`
        });
        return { success: true };
      } else {
        return {
          success: false,
          message: res.message || 'Failed to create account.'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || 'An error occurred during registration.'
      };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await ApiService.auth.logout();
    } catch (e) {
      // Proceed with client cleanup regardless
    } finally {
      clearAccessToken();
      setUser(null);
      setAddresses([]);
      showNotification({
        type: 'info',
        title: 'Signed Out',
        message: 'You have been safely signed out of your account.'
      });
    }
  };

  // Update profile handler
  const updateProfile = async (profileData) => {
    try {
      const res = await ApiService.users.updateProfile(profileData);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        showNotification({
          type: 'success',
          title: 'Profile Updated',
          message: 'Your account information has been saved.'
        });
        return { success: true };
      } else {
        showNotification({
          type: 'error',
          title: 'Update Failed',
          message: res.message || 'Could not update profile.'
        });
        return { success: false, message: res.message };
      }
    } catch (error) {
      showNotification({
        type: 'error',
        title: 'Error',
        message: error.message || 'Network error updating profile.'
      });
      return { success: false, message: error.message };
    }
  };

  // Change password handler
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await ApiService.auth.changePassword({ currentPassword, newPassword });
      if (res.success) {
        showNotification({
          type: 'success',
          title: 'Password Changed',
          message: 'Your password was updated. Please sign in with your new credentials.'
        });
        await logout();
        return { success: true };
      } else {
        showNotification({
          type: 'error',
          title: 'Password Change Failed',
          message: res.message || 'Failed to change password.'
        });
        return { success: false, message: res.message };
      }
    } catch (error) {
      showNotification({
        type: 'error',
        title: 'Error',
        message: error.message || 'Network error updating password.'
      });
      return { success: false, message: error.message };
    }
  };

  // Refresh user profile data
  const refreshUser = async () => {
    try {
      const res = await ApiService.auth.getMe();
      if (res.success && res.data?.user) {
        setUser(res.data.user);
      }
    } catch (e) {
      console.warn('[AuthContext]: Failed to refresh user profile');
    }
  };

  // Address operations
  const addAddress = async (data) => {
    const res = await ApiService.users.createAddress(data);
    if (res.success && res.data?.address) {
      await loadAddresses();
      showNotification({ type: 'success', title: 'Address Added', message: 'Address saved to your address book.' });
      return { success: true };
    }
    showNotification({ type: 'error', title: 'Error', message: res.message || 'Failed to save address.' });
    return { success: false, message: res.message };
  };

  const editAddress = async (id, data) => {
    const res = await ApiService.users.updateAddress(id, data);
    if (res.success && res.data?.address) {
      await loadAddresses();
      showNotification({ type: 'success', title: 'Address Updated', message: 'Address changes saved.' });
      return { success: true };
    }
    showNotification({ type: 'error', title: 'Error', message: res.message || 'Failed to update address.' });
    return { success: false, message: res.message };
  };

  const removeAddress = async (id) => {
    const res = await ApiService.users.deleteAddress(id);
    if (res.success) {
      await loadAddresses();
      showNotification({ type: 'info', title: 'Address Removed', message: 'Address deleted from your account.' });
      return { success: true };
    }
    showNotification({ type: 'error', title: 'Error', message: res.message || 'Failed to delete address.' });
    return { success: false, message: res.message };
  };

  const makeDefaultAddress = async (id) => {
    const res = await ApiService.users.setDefaultAddress(id);
    if (res.success) {
      await loadAddresses();
      showNotification({ type: 'success', title: 'Default Updated', message: 'Primary shipping address set.' });
      return { success: true };
    }
    showNotification({ type: 'error', title: 'Error', message: res.message || 'Failed to update default address.' });
    return { success: false, message: res.message };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshUser,
        addresses,
        loadAddresses,
        addAddress,
        editAddress,
        removeAddress,
        makeDefaultAddress
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
