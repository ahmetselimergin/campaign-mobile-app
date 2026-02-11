import { Share, Alert, Platform } from 'react-native';
import api from './api';

// Share campaign via native share dialog
export const shareCampaign = async (campaign) => {
  try {
    const shareMessage = `🎉 ${campaign.title}\n\n${campaign.description || ''}\n\n📍 ${campaign.brand?.name || ''}\n\nUygulamayı indirerek daha fazla kampanya keşfet!`;
    
    const result = await Share.share({
      message: shareMessage,
      title: campaign.title,
      ...(Platform.OS === 'ios' && { url: campaign.campaign_url }),
    });

    if (result.action === Share.sharedAction) {
      // User shared successfully
      if (result.activityType) {
        console.log('Shared with activity type:', result.activityType);
      } else {
        console.log('Campaign shared');
      }
      
      // Increment share count on backend
      await incrementShareCount(campaign.documentId || campaign.id);
      
      return { success: true, shared: true };
    } else if (result.action === Share.dismissedAction) {
      // User dismissed the share dialog
      console.log('Share dismissed');
      return { success: true, shared: false };
    }
  } catch (error) {
    console.error('Error sharing campaign:', error);
    Alert.alert('Hata', 'Kampanya paylaşılırken bir hata oluştu');
    return { success: false, error: error.message };
  }
};

// Increment share count on backend
const incrementShareCount = async (campaignId) => {
  try {
    await api.post(`/campaigns/${campaignId}/share`);
    console.log('Share count incremented for campaign:', campaignId);
  } catch (error) {
    console.error('Error incrementing share count:', error);
  }
};

// Generate campaign share link (for future deep linking)
export const generateShareLink = (campaign) => {
  const campaignId = campaign.documentId || campaign.id;
  // This would be your actual app URL with deep linking
  return `https://yourapp.com/campaign/${campaignId}`;
};

// Share via social media (optional - requires additional packages)
export const shareToSocialMedia = async (campaign, platform) => {
  // This would require specific social media SDKs
  // For now, we'll use the native share dialog
  return await shareCampaign(campaign);
};

export default {
  shareCampaign,
  generateShareLink,
  shareToSocialMedia,
  incrementShareCount,
};

