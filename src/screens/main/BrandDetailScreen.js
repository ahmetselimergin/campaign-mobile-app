import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Linking,
  Dimensions,
  Modal,
} from 'react-native';
import {
  ArrowLeft,
  MapPin,
  Globe,
  Calendar,
  Tag,
  Store,
  ChevronRight,
  X,
  Instagram,
  Facebook,
  Twitter,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api, { getImageUrl } from '../../services/api';

const { width } = Dimensions.get('window');

// Helper function to strip HTML tags
const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
};

export default function BrandDetailScreen({ route, navigation }) {
  const { brandId, brandData } = route.params;
  const [brand, setBrand] = useState(brandData || null);
  const [campaigns, setCampaigns] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [campaignsModalVisible, setCampaignsModalVisible] = useState(false);
  const [branchesModalVisible, setBranchesModalVisible] = useState(false);

  useEffect(() => {
    fetchBrandDetails();
    fetchBrandCampaigns();
    fetchBrandBranches();
  }, [brandId]);

  const fetchBrandDetails = async () => {
    try {
      const id = brandId || brandData?.documentId || brandData?.id;
      const response = await api.get(`/brands/${id}`, {
        params: {
          'populate[logo][fields][0]': 'url',
          'populate[logo][fields][1]': 'formats',
          'populate[header_image][fields][0]': 'url',
          'populate[header_image][fields][1]': 'formats',
          'populate[categories][fields][0]': 'name',
          'populate[categories][fields][1]': 'backgroundColor',
          'populate[categories][fields][2]': 'icon',
        },
      });
      const data = response.data?.data || response.data;
      setBrand(data);
    } catch (error) {
      console.error('Brand detail error:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchBrandCampaigns = async () => {
    try {
      const id = brandId || brandData?.documentId || brandData?.id;
      const response = await api.get('/campaigns', {
        params: {
          'filters[brand][documentId][$eq]': id,
          'populate[image][fields][0]': 'url',
          'populate[image][fields][1]': 'formats',
          'populate[brand][fields][0]': 'name',
          'pagination[pageSize]': 20,
          'sort': 'createdAt:desc',
        },
      });
      const data = response.data?.data || response.data;
      setCampaigns(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Brand campaigns error:', error.response?.data);
    }
  };

  const fetchBrandBranches = async () => {
    try {
      const id = brandId || brandData?.documentId || brandData?.id;
      const response = await api.get('/brand-locations', {
        params: {
          'filters[brand][documentId][$eq]': id,
          'filters[is_active][$eq]': true,
          'populate[image][fields][0]': 'url',
          'pagination[pageSize]': 50,
        },
      });
      const data = response.data?.data || response.data;
      setBranches(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Brand branches error:', error.response?.data);
    }
  };

  const openLink = (url) => {
    if (url) {
      const fullUrl = url.startsWith('http') ? url : `https://${url}`;
      Linking.openURL(fullUrl);
    }
  };

  if (loading && !brand) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
      </View>
    );
  }

  if (!brand) return null;

  const logoUrl = brand.logo?.url || brand.logo?.formats?.thumbnail?.url;
  const headerUrl = brand.header_image?.url || brand.header_image?.formats?.large?.url || brand.header_image?.formats?.medium?.url;
  const socialLinks = [
    { key: 'website', label: 'Web', value: brand.website, icon: Globe, color: '#f97316' },
    { key: 'instagram', label: 'Instagram', value: brand.instagram, icon: Instagram, color: '#E1306C' },
    { key: 'facebook', label: 'Facebook', value: brand.facebook, icon: Facebook, color: '#4267B2' },
    { key: 'twitter', label: 'Twitter', value: brand.twitter, icon: Twitter, color: '#1DA1F2' },
  ].filter(s => s.value);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Header */}
        <View style={styles.heroContainer}>
          {headerUrl ? (
            <Image source={{ uri: getImageUrl(headerUrl) }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]} />
          )}
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
            style={styles.heroGradient}
          />

          {/* Back Button */}
          <SafeAreaView style={styles.headerOverlay}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <ArrowLeft color="#fff" size={24} />
            </TouchableOpacity>
          </SafeAreaView>

          {/* Brand Logo & Name overlay */}
          <View style={styles.heroContent}>
            {logoUrl ? (
              <Image source={{ uri: getImageUrl(logoUrl) }} style={styles.heroLogo} />
            ) : (
              <View style={styles.heroLogoPlaceholder}>
                <Store size={28} color="#9ca3af" />
              </View>
            )}
            <Text style={styles.heroName}>{brand.name}</Text>
            {brand.categories && brand.categories.length > 0 && (
              <View style={styles.heroCategoryRow}>
                {brand.categories.slice(0, 3).map((cat) => (
                  <View key={cat.id} style={[styles.heroCategoryBadge, { backgroundColor: cat.backgroundColor || 'rgba(255,255,255,0.2)' }]}>
                    <Text style={styles.heroCategoryText}>{cat.name}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{campaigns.length}</Text>
            <Text style={styles.statLabel}>Kampanya</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{branches.length}</Text>
            <Text style={styles.statLabel}>Şube</Text>
          </View>
        </View>

        {/* Description */}
        {brand.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hakkında</Text>
            <Text style={styles.descriptionText}>{brand.description}</Text>
          </View>
        )}

        {/* Social Links - Icon Grid */}
        {socialLinks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bağlantılar</Text>
            <View style={styles.socialIconGrid}>
              {socialLinks.map((link) => {
                const IconComponent = link.icon;
                return (
                  <TouchableOpacity
                    key={link.key}
                    style={styles.socialIconBox}
                    onPress={() => openLink(link.value)}
                    activeOpacity={0.7}
                  >
                    <IconComponent size={22} color={link.color} />
                    <Text style={styles.socialIconLabel}>{link.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Campaigns Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kampanyalar</Text>
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => campaigns.length > 0 && setCampaignsModalVisible(true)}
            activeOpacity={campaigns.length > 0 ? 0.7 : 1}
          >
            <View style={[styles.infoCardIcon, { backgroundColor: '#eef2ff' }]}>
              <Tag size={20} color="#f97316" />
            </View>
            <View style={styles.infoCardContent}>
              <Text style={styles.infoCardTitle}>Kampanyalar</Text>
              <Text style={styles.infoCardSubtitle}>
                {campaigns.length > 0 ? `${campaigns.length} aktif kampanya` : 'Henüz kampanya yok'}
              </Text>
            </View>
            {campaigns.length > 0 && <ChevronRight size={20} color="#d1d5db" />}
          </TouchableOpacity>
        </View>

        {/* Branches Card */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <Text style={styles.sectionTitle}>Şubeler</Text>
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => branches.length > 0 && setBranchesModalVisible(true)}
            activeOpacity={branches.length > 0 ? 0.7 : 1}
          >
            <View style={[styles.infoCardIcon, { backgroundColor: '#fef3c7' }]}>
              <MapPin size={20} color="#f59e0b" />
            </View>
            <View style={styles.infoCardContent}>
              <Text style={styles.infoCardTitle}>Şubeler</Text>
              <Text style={styles.infoCardSubtitle}>
                {branches.length > 0 ? `${branches.length} şube` : 'Henüz şube yok'}
              </Text>
            </View>
            {branches.length > 0 && <ChevronRight size={20} color="#d1d5db" />}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Campaigns Modal */}
      <Modal
        visible={campaignsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setCampaignsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Kampanyalar ({campaigns.length})</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setCampaignsModalVisible(false)}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={campaigns}
              keyExtractor={(item) => String(item.id || item.documentId)}
              renderItem={({ item }) => {
                const imageUrl = item.image?.url || item.image?.formats?.small?.url;
                return (
                  <TouchableOpacity
                    style={styles.modalListItem}
                    onPress={() => {
                      setCampaignsModalVisible(false);
                      navigation.navigate('CampaignDetail', { campaignId: item.documentId || item.id });
                    }}
                    activeOpacity={0.7}
                  >
                    {imageUrl ? (
                      <Image source={{ uri: getImageUrl(imageUrl) }} style={styles.modalItemImage} />
                    ) : (
                      <View style={[styles.modalItemImage, styles.modalItemImagePlaceholder]}>
                        <Tag size={18} color="#9ca3af" />
                      </View>
                    )}
                    <View style={styles.modalItemInfo}>
                      <Text style={styles.modalItemTitle} numberOfLines={2}>{item.title}</Text>
                      <Text style={styles.modalItemSubtitle} numberOfLines={1}>{stripHtml(item.description)}</Text>
                      <View style={styles.modalItemMeta}>
                        {item.discount_rate && (
                          <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>%{item.discount_rate}</Text>
                          </View>
                        )}
                        <View style={styles.dateBadge}>
                          <Calendar size={10} color="#6b7280" />
                          <Text style={styles.dateText}>
                            {new Date(item.end_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <ChevronRight size={18} color="#d1d5db" />
                  </TouchableOpacity>
                );
              }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalListContent}
              ListEmptyComponent={
                <View style={styles.emptySection}>
                  <Tag size={24} color="#d1d5db" />
                  <Text style={styles.emptyText}>Henüz kampanya yok</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>

      {/* Branches Modal */}
      <Modal
        visible={branchesModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setBranchesModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Şubeler ({branches.length})</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setBranchesModalVisible(false)}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={branches}
              keyExtractor={(item) => String(item.id || item.documentId)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalListItem}
                  onPress={() => {
                    setBranchesModalVisible(false);
                    navigation.navigate('BranchDetail', { location: item });
                  }}
                  activeOpacity={0.7}
                >
                  <View style={[styles.modalItemIconBox, { backgroundColor: '#eef2ff' }]}>
                    <MapPin size={18} color="#f97316" />
                  </View>
                  <View style={styles.modalItemInfo}>
                    <Text style={styles.modalItemTitle} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.modalItemSubtitle} numberOfLines={1}>
                      {item.district}, {item.city}
                    </Text>
                  </View>
                  <ChevronRight size={18} color="#d1d5db" />
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalListContent}
              ListEmptyComponent={
                <View style={styles.emptySection}>
                  <MapPin size={24} color="#d1d5db" />
                  <Text style={styles.emptyText}>Henüz şube yok</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },

  // Hero
  heroContainer: {
    height: 260,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroPlaceholder: {
    backgroundColor: '#f97316',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
    marginTop: Platform.OS === 'ios' ? 8 : StatusBar.currentHeight + 8,
  },
  heroContent: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  heroLogo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: '#f3f4f6',
    marginBottom: 10,
  },
  heroLogoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
  },
  heroCategoryRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  heroCategoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  heroCategoryText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#e5e7eb',
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f97316',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 22,
  },

  // Social Icons Grid
  socialIconGrid: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  socialIconBox: {
    width: 72,
    height: 72,
    backgroundColor: '#fff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  socialIconLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 6,
  },

  // Info Card (Campaign / Branch summary card)
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  infoCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  infoCardSubtitle: {
    fontSize: 13,
    color: '#6b7280',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    minHeight: '40%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalListContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  modalListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  modalItemImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
  },
  modalItemImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  modalItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  modalItemSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  modalItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  discountBadge: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#f97316',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 11,
    color: '#6b7280',
  },

  // Empty
  emptySection: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    color: '#9ca3af',
  },
});

