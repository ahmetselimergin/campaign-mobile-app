import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  Image,
  Dimensions
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeft, 
  Bell, 
  MapPin, 
  Shield, 
  LogOut,
  ChevronRight,
  Edit2,
  LogIn,
  Ticket,
  UtensilsCrossed,
  ShoppingBag,
  ArrowRight
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../services/api';
import { getImageUrl } from '../../services/api';
import packageJson from '../../../package.json';
import { ProfileSkeleton } from '../../components/SkeletonLoader';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.65;

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [savedCampaigns, setSavedCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSavedCampaigns();
    }
  }, [user]);

  const fetchSavedCampaigns = async () => {
    try {
      setLoading(true);
      const { getSavedCampaigns } = require('../../services/favoriteService');
      const result = await getSavedCampaigns();
      if (result.success && result.campaigns) {
        // Backend directly returns campaigns array
        setSavedCampaigns(result.campaigns);
      }
    } catch (error) {
      console.error('Error fetching saved campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <LinearGradient
        colors={['#ede9fe', '#f3f0ff', '#f9f8ff', '#ffffff', '#ffffff']}
        locations={[0, 0.15, 0.3, 0.5, 1]}
        style={styles.guestGradient}
      >
        {/* Decorative dots */}
        <View style={[styles.decorDot, { width: 8, height: 8, backgroundColor: '#c084fc', top: 55, left: 40 }]} />
        <View style={[styles.decorDot, { width: 6, height: 6, backgroundColor: '#67e8f9', top: 70, right: width * 0.32 }]} />
        <View style={[styles.decorDot, { width: 10, height: 10, backgroundColor: '#fb923c', top: 210, right: 55 }]} />
        <View style={[styles.decorDot, { width: 6, height: 6, backgroundColor: '#86efac', top: 110, right: width * 0.28 }]} />

        {/* Icon cluster */}
        <View style={styles.iconCluster}>
          <View style={[styles.floatingIcon, styles.iconMain, { transform: [{ rotate: '3deg' }] }]}>
            <Ticket size={36} color="#5850ec" />
          </View>
          <View style={styles.iconRow}>
            <View style={[styles.floatingIcon, styles.iconSub, { transform: [{ rotate: '-6deg' }] }]}>
              <UtensilsCrossed size={24} color="#f97316" />
            </View>
            <View style={[styles.floatingIcon, styles.iconSub, { transform: [{ rotate: '12deg' }] }]}>
              <ShoppingBag size={24} color="#14b8a6" />
            </View>
          </View>
        </View>

        {/* Content */}
        <View style={styles.guestContent}>
          <Text style={styles.guestTitle}>Çevrendeki Fırsatları</Text>
          <Text style={styles.guestTitleHighlight}>Keşfet</Text>
          <Text style={styles.guestDescription}>
            Size özel kampanyaları kaçırmamak ve yerel favorilerinizi kaydetmek için oturum açın.
          </Text>

          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={() => navigation.navigate('Login')}
          >
            <LogIn size={20} color="#fff" />
            <Text style={styles.loginButtonText}>Giriş Yap</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.registerButton} 
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerButtonText}>Hesap Oluştur</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.guestLink}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.guestLinkText}>Misafir Olarak Devam Et</Text>
            <ArrowRight size={16} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Hesabınızdan çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Çıkış Yap', onPress: logout, style: 'destructive' },
      ]
    );
  };

  const getUserRole = () => {
    if (user?.role?.name === 'Admin' || user?.role?.type === 'admin') {
      return 'Yönetici';
    } else if (user?.role?.name === 'Brand Owner' || user?.role?.type === 'brand_owner') {
      return 'Marka Sahibi';
    }
    return 'Kullanıcı';
  };

  const handleCampaignPress = (campaign) => {
    navigation.navigate('CampaignDetail', { campaignId: campaign.documentId || campaign.id });
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profil</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Profile Info */}
        <View style={styles.profileSection}>
          <View style={styles.profileRow}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>
                  {user?.full_name?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.editBadge}>
                <Edit2 size={12} color="#fff" />
              </View>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.full_name || user?.username}</Text>
              <TouchableOpacity>
                <Text style={styles.editProfileText}>Profilimi Düzenle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Saved Campaigns */}
        <View style={styles.savedSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Kaydedilen Kampanyalar</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>Hepsini Gör</Text>
            </TouchableOpacity>
          </View>

          {savedCampaigns.length === 0 ? (
            <View style={styles.emptyCampaigns}>
              <Text style={styles.emptyText}>Henüz kaydedilmiş kampanya yok</Text>
            </View>
          ) : (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.campaignsScroll}
            >
              {savedCampaigns.map((campaign, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.campaignCard}
                  onPress={() => handleCampaignPress(campaign)}
                >
                  <Image 
                    source={{ uri: getImageUrl(campaign.image?.url || campaign.image?.formats?.medium?.url) }} 
                    style={styles.campaignImage}
                  />
                  <View style={styles.campaignInfo}>
                    <Text style={styles.campaignTitle} numberOfLines={2}>
                      {campaign.title}
                    </Text>
                    <Text style={styles.campaignBrand} numberOfLines={1}>
                      {campaign.brand?.name}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Account Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Hesap Ayarları</Text>

          <TouchableOpacity 
            style={styles.settingCard}
            onPress={() => navigation.navigate('NotificationPreferences')}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#dbeafe' }]}>
              <Bell size={24} color="#3b82f6" />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Bildirim Tercihleri</Text>
              <Text style={styles.settingSubtitle}>Kampanya ve duyuru bildirimleri</Text>
            </View>
            <ChevronRight size={20} color="#d1d5db" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingCard}
            onPress={() => navigation.navigate('LocationSettings')}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#d1fae5' }]}>
              <MapPin size={24} color="#10b981" />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Konum Ayarları</Text>
              <Text style={styles.settingSubtitle}>Fırsatları konumuna göre filtrele</Text>
            </View>
            <ChevronRight size={20} color="#d1d5db" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingCard}
            onPress={() => navigation.navigate('SecurityPrivacy')}
          >
            <View style={[styles.settingIcon, { backgroundColor: '#e9d5ff' }]}>
              <Shield size={24} color="#a855f7" />
            </View>
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>Güvenlik ve Gizlilik</Text>
              <Text style={styles.settingSubtitle}>Şifre ve veri izinlerini yönet</Text>
            </View>
            <ChevronRight size={20} color="#d1d5db" />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Oturumu Kapat</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={styles.versionText}>Versiyon {packageJson.version}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  profileSection: {
    backgroundColor: '#fff',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0e7ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#f97316',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  editProfileText: {
    fontSize: 13,
    fontWeight: '400',
    color: '#6b7280',
  },
  savedSection: {
    marginTop: 16,
    paddingVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f97316',
  },
  emptyCampaigns: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  campaignsScroll: {
    paddingHorizontal: 20,
  },
  campaignCard: {
    width: CARD_WIDTH,
    marginRight: 16,
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  campaignImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#e5e7eb',
  },
  campaignInfo: {
    padding: 12,
  },
  campaignTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  campaignBrand: {
    fontSize: 14,
    color: '#6b7280',
  },
  settingsSection: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  settingsSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  settingIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    lineHeight: 18,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 20,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#9ca3af',
    marginBottom: 100,
  },
  // Guest Screen Styles
  guestGradient: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 70,
  },
  decorDot: {
    position: 'absolute',
    borderRadius: 50,
  },
  iconCluster: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: -14,
  },
  floatingIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  iconMain: {
    width: 96,
    height: 96,
    borderRadius: 24,
    zIndex: 2,
  },
  iconSub: {
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  guestContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 36,
    width: '100%',
  },
  guestTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1f2937',
    textAlign: 'center',
  },
  guestTitleHighlight: {
    fontSize: 28,
    fontWeight: '800',
    color: '#f97316',
    textAlign: 'center',
    marginBottom: 16,
  },
  guestDescription: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 36,
    lineHeight: 23,
  },
  loginButton: {
    flexDirection: 'row',
    backgroundColor: '#f97316',
    paddingVertical: 17,
    paddingHorizontal: 20,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  registerButton: {
    backgroundColor: '#f9fafb',
    paddingVertical: 17,
    paddingHorizontal: 20,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 24,
  },
  registerButtonText: {
    color: '#1f2937',
    fontSize: 17,
    fontWeight: '700',
  },
  guestLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  guestLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9ca3af',
  },
});
