import api from './api';

/**
 * Kampanyayı favorilere ekle/çıkar
 */
export const toggleFavorite = async (campaignId) => {
  try {
    const response = await api.post(`/campaigns/${campaignId}/save`);
    return {
      success: true,
      message: response.data?.message || 'Kampanya kaydedildi',
    };
  } catch (error) {
    console.error('Toggle favorite error:', error);
    
    // Check if it's a 401 (unauthorized) error
    const isUnauthorized = error.response?.status === 401;
    
    return {
      success: false,
      requiresLogin: isUnauthorized,
      message: error.response?.data?.error?.message || error.response?.data?.message || 'Bir hata oluştu',
    };
  }
};

/**
 * Kaydedilen kampanyaları getir
 */
export const getSavedCampaigns = async () => {
  try {
    const response = await api.get('/campaigns/saved/list');
    return {
      success: true,
      campaigns: response.data || [],
    };
  } catch (error) {
    console.error('Get saved campaigns error:', error);
    return {
      success: false,
      campaigns: [],
      message: error.response?.data?.message || 'Bir hata oluştu',
    };
  }
};

/**
 * Kampanyanın kaydedilip kaydedilmediğini kontrol et
 */
export const checkIfSaved = (campaignId, savedCampaigns) => {
  if (!savedCampaigns || !Array.isArray(savedCampaigns)) {
    return false;
  }
  // savedCampaigns artık direkt campaign objelerini içeriyor
  return savedCampaigns.some(
    campaign => campaign?.id === campaignId || campaign?.documentId === campaignId
  );
};

