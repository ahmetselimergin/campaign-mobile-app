import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEYS = {
  CAMPAIGNS: 'cached_campaigns',
  CATEGORIES: 'cached_categories',
  SAVED_CAMPAIGNS: 'cached_saved_campaigns',
  LAST_SYNC: 'last_sync_time',
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Check if cache is still valid
export const isCacheValid = async (key) => {
  try {
    const lastSync = await AsyncStorage.getItem(`${key}_timestamp`);
    if (!lastSync) return false;
    
    const now = Date.now();
    const diff = now - parseInt(lastSync);
    return diff < CACHE_DURATION;
  } catch (error) {
    console.error('Error checking cache validity:', error);
    return false;
  }
};

// Save data to cache
export const saveToCache = async (key, data) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
    await AsyncStorage.setItem(`${key}_timestamp`, Date.now().toString());
    console.log(`Data cached for key: ${key}`);
    return true;
  } catch (error) {
    console.error('Error saving to cache:', error);
    return false;
  }
};

// Get data from cache
export const getFromCache = async (key) => {
  try {
    const data = await AsyncStorage.getItem(key);
    if (!data) return null;
    
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading from cache:', error);
    return null;
  }
};

// Clear specific cache
export const clearCache = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    await AsyncStorage.removeItem(`${key}_timestamp`);
    console.log(`Cache cleared for key: ${key}`);
    return true;
  } catch (error) {
    console.error('Error clearing cache:', error);
    return false;
  }
};

// Clear all cache
export const clearAllCache = async () => {
  try {
    const keys = Object.values(CACHE_KEYS);
    for (const key of keys) {
      await clearCache(key);
    }
    console.log('All cache cleared');
    return true;
  } catch (error) {
    console.error('Error clearing all cache:', error);
    return false;
  }
};

// Campaigns cache
export const cacheCampaigns = async (campaigns) => {
  return await saveToCache(CACHE_KEYS.CAMPAIGNS, campaigns);
};

export const getCachedCampaigns = async () => {
  const isValid = await isCacheValid(CACHE_KEYS.CAMPAIGNS);
  if (!isValid) return null;
  
  return await getFromCache(CACHE_KEYS.CAMPAIGNS);
};

// Categories cache
export const cacheCategories = async (categories) => {
  return await saveToCache(CACHE_KEYS.CATEGORIES, categories);
};

export const getCachedCategories = async () => {
  const isValid = await isCacheValid(CACHE_KEYS.CATEGORIES);
  if (!isValid) return null;
  
  return await getFromCache(CACHE_KEYS.CATEGORIES);
};

// Saved campaigns cache
export const cacheSavedCampaigns = async (campaigns) => {
  return await saveToCache(CACHE_KEYS.SAVED_CAMPAIGNS, campaigns);
};

export const getCachedSavedCampaigns = async () => {
  const isValid = await isCacheValid(CACHE_KEYS.SAVED_CAMPAIGNS);
  if (!isValid) return null;
  
  return await getFromCache(CACHE_KEYS.SAVED_CAMPAIGNS);
};

// Get cache size
export const getCacheSize = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key => 
      key.includes('cached_') || key.includes('_timestamp')
    );
    
    let totalSize = 0;
    for (const key of cacheKeys) {
      const data = await AsyncStorage.getItem(key);
      if (data) {
        totalSize += data.length;
      }
    }
    
    return {
      keys: cacheKeys.length,
      sizeInBytes: totalSize,
      sizeInKB: (totalSize / 1024).toFixed(2),
    };
  } catch (error) {
    console.error('Error getting cache size:', error);
    return null;
  }
};

export default {
  CACHE_KEYS,
  isCacheValid,
  saveToCache,
  getFromCache,
  clearCache,
  clearAllCache,
  cacheCampaigns,
  getCachedCampaigns,
  cacheCategories,
  getCachedCategories,
  cacheSavedCampaigns,
  getCachedSavedCampaigns,
  getCacheSize,
};

