import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      const token = await AsyncStorage.getItem('token');
      
      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Failed to load user', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);
      // Strapi auth endpoint
      const response = await api.post('/auth/local', {
        identifier: email,
        password: password,
      });
      const { jwt, user: userData } = response.data;
      
      // Fetch user's brand if exists
      let userBrand = null;
      try {
        // Try different filter formats for Strapi 5
        const brandResponse = await api.get('/brands', {
          params: {
            'filters[owner][id][$eq]': userData.id,
            'populate': '*',
          },
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        });
        
        if (brandResponse.data && brandResponse.data.length > 0) {
          userBrand = brandResponse.data[0];
        }
      } catch (brandError) {
        // If filter format fails, try without filter (get all and filter client-side)
        try {
          const allBrandsResponse = await api.get('/brands', {
            params: {
              'populate': '*',
            },
            headers: {
              Authorization: `Bearer ${jwt}`,
            },
          });
          
          if (allBrandsResponse.data) {
            const userBrands = allBrandsResponse.data.filter(
              brand => brand.owner?.id === userData.id || brand.owner === userData.id
            );
            if (userBrands.length > 0) {
              userBrand = userBrands[0];
            }
          }
        } catch (fallbackError) {
          console.error('Brand fetch error (fallback also failed):', fallbackError);
          // Continue even if brand fetch fails
        }
      }
      
      // Add brand info to user object
      const userWithBrand = {
        ...userData,
        brand: userBrand,
        is_brand_owner: !!userBrand,
      };
      
      await AsyncStorage.setItem('token', jwt);
      await AsyncStorage.setItem('user', JSON.stringify(userWithBrand));
      setUser(userWithBrand);
      
      console.log('Login successful', userWithBrand.is_brand_owner ? '(Brand Owner)' : '(Regular User)');
      return { success: true };
    } catch (error) {
      console.error('Login error detail:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.error?.message || error.response?.data?.message || error.message || 'Giriş başarısız' 
      };
    }
  };

  const register = async (userData) => {
    try {
      console.log('Attempting registration for:', userData.email);
      // Generate unique username from full_name or email
      const baseUsername = userData.full_name 
        ? userData.full_name.toLowerCase().replace(/\s+/g, '_').substring(0, 20)
        : userData.email.split('@')[0];
      
      const username = `${baseUsername}_${Date.now().toString().slice(-6)}`;
      
      const registerPayload = {
        username: username,
        email: userData.email,
        password: userData.password,
      };
      
      const response = await api.post('/auth/local/register', registerPayload);
      const { jwt, user: newUserData } = response.data;
      
      // Store user data (normal user registration only)
      const userObj = {
        ...newUserData,
        full_name: userData.full_name,
        brand: null,
        is_brand_owner: false,
      };
      
      await AsyncStorage.setItem('token', jwt);
      await AsyncStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      console.log('Registration successful (Regular User)');
      return { success: true };
    } catch (error) {
      console.error('Registration error detail:', error.response?.data || error.message);
      return { 
        success: false, 
        error: error.response?.data?.error?.message || error.response?.data?.message || error.message || 'Kayıt başarısız' 
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const token = await AsyncStorage.getItem('token');
      console.log('Change password - Token exists:', !!token);
      console.log('Change password - Sending request...');
      
      // Strapi 5 expects: currentPassword, password, passwordConfirmation
      const response = await axios.post(
        `${api.defaults.baseURL}/auth/change-password`,
        {
          currentPassword: currentPassword,
          password: newPassword,
          passwordConfirmation: newPassword,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      console.log('Change password - Success');
      
      // Strapi returns new JWT after password change
      if (response.data?.jwt) {
        await AsyncStorage.setItem('token', response.data.jwt);
        console.log('Change password - New JWT saved');
      }
      
      return { success: true };
    } catch (error) {
      console.error('Change password error:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.error?.message || 'Şifre değiştirme başarısız';
      
      // Translate common Strapi error messages
      let translatedError = errorMessage;
      if (errorMessage === 'The provided current password is invalid') {
        translatedError = 'Girdiğiniz mevcut şifre yanlış. Lütfen doğru şifreyi girin.';
      }
      
      return {
        success: false,
        error: translatedError,
      };
    }
  };

  const deleteAccount = async () => {
    try {
      // Delete user account via Strapi users-permissions
      await api.delete(`/users/${user.id}`);
      
      // Clear local data
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('privacy_settings');
      await AsyncStorage.removeItem('biometric_enabled');
      setUser(null);
      
      return { success: true };
    } catch (error) {
      console.error('Delete account error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Hesap silme başarısız',
      };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};
