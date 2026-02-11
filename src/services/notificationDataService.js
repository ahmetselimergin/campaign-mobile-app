import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_KEY = 'app_notifications';

// Bildirim oluştur
export const createNotification = async (notification) => {
  try {
    const existing = await getNotifications();
    const newNotification = {
      id: Date.now(),
      read: false,
      createdAt: new Date().toISOString(),
      ...notification,
    };
    
    const updated = [newNotification, ...existing];
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return { success: true, notification: newNotification };
  } catch (error) {
    console.error('Error creating notification:', error);
    return { success: false, error: error.message };
  }
};

// Tüm bildirimleri getir
export const getNotifications = async () => {
  try {
    const stored = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting notifications:', error);
    return [];
  }
};

// Bildirimi okundu olarak işaretle
export const markNotificationAsRead = async (notificationId) => {
  try {
    const notifications = await getNotifications();
    const updated = notifications.map(n =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return { success: true };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

// Tüm bildirimleri okundu olarak işaretle
export const markAllAsRead = async () => {
  try {
    const notifications = await getNotifications();
    const updated = notifications.map(n => ({ ...n, read: true }));
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return { success: true };
  } catch (error) {
    console.error('Error marking all as read:', error);
    return { success: false, error: error.message };
  }
};

// Bildirimi sil
export const deleteNotification = async (notificationId) => {
  try {
    const notifications = await getNotifications();
    const updated = notifications.filter(n => n.id !== notificationId);
    await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    return { success: true };
  } catch (error) {
    console.error('Error deleting notification:', error);
    return { success: false, error: error.message };
  }
};

// Tüm bildirimleri temizle
export const clearAllNotifications = async () => {
  try {
    await AsyncStorage.removeItem(NOTIFICATIONS_KEY);
    return { success: true };
  } catch (error) {
    console.error('Error clearing notifications:', error);
    return { success: false, error: error.message };
  }
};

// Okunmamış bildirim sayısını getir
export const getUnreadCount = async () => {
  try {
    const notifications = await getNotifications();
    return notifications.filter(n => !n.read).length;
  } catch (error) {
    console.error('Error getting unread count:', error);
    return 0;
  }
};

// Yeni kampanya bildirimi oluştur
export const createNewCampaignNotification = async (campaign) => {
  return await createNotification({
    type: 'new_campaign',
    title: 'Yeni Kampanya!',
    message: `${campaign.brand?.name || 'Yeni'} kampanyası eklendi: ${campaign.title}`,
    campaignId: campaign.documentId || campaign.id,
    time: 'Şimdi',
  });
};

// Kayıtlı kampanya güncelleme bildirimi
export const createCampaignUpdateNotification = async (campaign) => {
  return await createNotification({
    type: 'saved_campaign',
    title: 'Kampanya Güncellendi',
    message: `Kaydettiğiniz "${campaign.title}" kampanyasında güncelleme var`,
    campaignId: campaign.documentId || campaign.id,
    time: 'Şimdi',
  });
};

// Promosyon bildirimi
export const createPromotionNotification = async (title, message, campaignId = null) => {
  return await createNotification({
    type: 'promotion',
    title,
    message,
    campaignId,
    time: 'Şimdi',
  });
};

// Kampanya sona eriyor bildirimi
export const createExpiringNotification = async (campaign) => {
  return await createNotification({
    type: 'expiring',
    title: 'Kampanya Sona Eriyor',
    message: `"${campaign.title}" kampanyası yakında sona erecek`,
    campaignId: campaign.documentId || campaign.id,
    time: 'Şimdi',
  });
};

// Zaman formatı (örnek: "5 dakika önce", "2 saat önce")
export const formatTimeAgo = (dateString) => {
  const now = new Date();
  const then = new Date(dateString);
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return 'Az önce';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} dakika önce`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} saat önce`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} gün önce`;
  return then.toLocaleDateString('tr-TR');
};

export default {
  createNotification,
  getNotifications,
  markNotificationAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  getUnreadCount,
  createNewCampaignNotification,
  createCampaignUpdateNotification,
  createPromotionNotification,
  createExpiringNotification,
  formatTimeAgo,
};

