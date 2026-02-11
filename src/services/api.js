import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Use strict localhost for Android emulator (10.0.2.2), otherwise use machine IP
// Change the machine IP (192.168.1.154) to match your current network IP if needed
const MACHINE_IP = '192.168.1.154';
const PORT = '1337';

const DEV_API_URL = Platform.OS === 'android' 
  ? `http://10.0.2.2:${PORT}/api` 
  : `http://${MACHINE_IP}:${PORT}/api`;

const api = axios.create({
  baseURL: DEV_API_URL,
  timeout: 10000, // 10 second timeout to prevent hanging UI
  headers: {
    'Content-Type': 'application/json',
  },
});

// Log API URL for debugging
console.log('API Base URL:', DEV_API_URL);

// Export base URL (host + port) for resolving relative paths
export const BASE_URL = DEV_API_URL.replace('/api', '');

// Recursive function to normalize Strapi response
const normalize = (data) => {
  const isObject = (data) =>
    Object.prototype.toString.call(data) === '[object Object]';
  const isArray = (data) =>
    Object.prototype.toString.call(data) === '[object Array]';

  const flatten = (data) => {
    if (!data) return null;

    if (isArray(data)) {
      return data.map((item) => flatten(item));
    }

    if (isObject(data)) {
      if (isArray(data.data)) {
        data = [...data.data];
      } else if (isObject(data.data)) {
        data = flatten(data.data);
      } else if (data.data === null) {
        data = null;
      } else {
        if (isObject(data.attributes)) {
          const { attributes, id, ...rest } = data;
          data = { id, ...attributes, ...rest };
        }
      }

      for (const key in data) {
        if (!['id'].includes(key)) { // Skip processing ID again
            data[key] = flatten(data[key]);
        }
      }

      return data;
    }

    return data;
  };

  return flatten(data);
};

// Helper to resolve relative image URLs
export const getImageUrl = (url) => {
  if (!url) return null;
  
  // Handle Strapi media object (if not fully normalized or if valid object passed)
  if (typeof url === 'object') {
    // Try different Strapi media formats
    if (url.url) {
      url = url.url;
    } else if (url.formats) {
      // Try large, medium, small, thumbnail in order
      url = url.formats.large?.url || url.formats.medium?.url || url.formats.small?.url || url.formats.thumbnail?.url || null;
      if (!url) return null;
    } else if (url.data) {
      if (url.data.attributes && url.data.attributes.url) {
        url = url.data.attributes.url;
      } else if (url.data.url) {
        url = url.data.url;
      } else {
        return null;
      }
    } else {
      return null;
    }
  }
  
  // If it's a full URL and contains localhost, replace it with BASE_URL
  if (typeof url === 'string' && url.startsWith('http')) {
    if (url.includes('localhost:1337') || url.includes('localhost:3000')) {
        // Replace typical localhost ports
        return url.replace(/http:\/\/localhost:\d+/, BASE_URL);
    }
    return url;
  }
  
  // For relative paths
  if (typeof url === 'string') {
    return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  
  return null;
};

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Token attached:', token.substring(0, 20) + '...');
    } else {
      console.log('No token found');
    }
    // Log request for debugging
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    // Normalize Strapi response if it contains 'data'
    // But be careful not to normalize auth responses improperly if they don't have 'data' wrapper the same way
    // Strapi auth: { jwt: '...', user: { ... } } -> No 'data' wrapper at root usually
    // Strapi find: { data: [...], meta: ... }
    // Custom endpoints: Direct array or object (no 'data' wrapper)
    
    // Only normalize if response has 'data' wrapper (standard Strapi format)
    // Skip normalization for custom endpoints that return direct arrays/objects
    if (response.data && response.data.data !== undefined && !Array.isArray(response.data)) {
        response.data = normalize(response.data);
    }
    return response;
  },
  (error) => {
    // Log error details for debugging
    if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
      console.error('Network Error: Strapi server is not running or unreachable');
      console.error('Check if Strapi is running on:', DEV_API_URL.replace('/api', ''));
    } else {
      console.error('API Error:', error.message);
      console.error('Error Code:', error.code);
      console.error('Error Response:', error.response?.data);
      console.error('Error Status:', error.response?.status);
    }
    
    if (error.response?.status === 401) {
      // Handle unauthorized (logout user)
      AsyncStorage.removeItem('token');
      AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default api;
