import api from './api';

/**
 * Fetch all active brand locations
 */
export const getBrandLocations = async () => {
  try {
    const response = await api.get('/brand-locations', {
      params: {
        'populate[brand][populate]': 'logo',
        'populate[image][fields][0]': 'url',
        'populate[image][fields][1]': 'formats',
        'filters[is_active][$eq]': true,
        'status': 'published',
      },
    });

    const data = response.data?.data || response.data || [];
    const result = Array.isArray(data) ? data : [];
    
    return result;
  } catch (error) {
    console.error('Get brand locations error:', error);
    return [];
  }
};

/**
 * Fetch locations for a specific brand
 */
export const getBrandLocationsByBrand = async (brandId) => {
  try {
    const response = await api.get('/brand-locations', {
      params: {
        'populate[brand][populate]': 'logo',
        'populate[image][fields][0]': 'url',
        'populate[image][fields][1]': 'formats',
        'filters[brand][id][$eq]': brandId,
        'filters[is_active][$eq]': true,
        'status': 'published',
      },
    });

    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Get brand locations by brand error:', error);
    return [];
  }
};

/**
 * Fetch locations for a specific campaign
 */
export const getCampaignLocations = async (campaignId) => {
  try {
    const response = await api.get(`/campaigns/${campaignId}`, {
      params: {
        'populate[locations][populate][0]': 'brand',
        'populate[locations][populate][1]': 'image',
        'populate[locations][populate][brand][populate]': 'logo',
      },
    });

    const campaign = response.data?.data || response.data;
    return campaign?.locations || [];
  } catch (error) {
    console.error('Get campaign locations error:', error);
    return [];
  }
};

/**
 * Calculate distance between two coordinates in km (Haversine formula)
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

const deg2rad = (deg) => {
  return deg * (Math.PI / 180);
};

/**
 * Format distance for display
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${distanceKm.toFixed(1)}km`;
};

/**
 * Check if a location is currently open based on working_hours
 * working_hours format: { "monday": { "open": "09:00", "close": "22:00" }, ... }
 */
export const isLocationOpen = (workingHours) => {
  if (!workingHours) return null; // Unknown

  const now = new Date();
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = days[now.getDay()];
  const todayHours = workingHours[today];

  if (!todayHours || todayHours.closed) return false;

  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return currentTime >= todayHours.open && currentTime <= todayHours.close;
};

/**
 * Get today's working hours as a string
 */
export const getTodayHours = (workingHours) => {
  if (!workingHours) return 'Bilgi yok';

  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = days[new Date().getDay()];
  const todayHours = workingHours[today];

  if (!todayHours || todayHours.closed) return 'Bugün kapalı';
  return `${todayHours.open} - ${todayHours.close}`;
};

