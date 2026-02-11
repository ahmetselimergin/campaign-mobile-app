import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  Dimensions,
  Modal,
  FlatList,
} from 'react-native';
import { 
  Plus, 
  Eye, 
  Heart, 
  Share2, 
  Edit3, 
  Trash2,
  TrendingUp,
  Calendar,
  MapPin,
  ChevronRight,
  Store,
  X,
  Megaphone,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import api, { getImageUrl } from '../../services/api';
import { CampaignCardSkeleton } from '../../components/SkeletonLoader';

const { width } = Dimensions.get('window');

export default function BrandDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [branches, setBranches] = useState([]);
  const [campaignsModalVisible, setCampaignsModalVisible] = useState(false);
  const [branchesModalVisible, setBranchesModalVisible] = useState(false);
  const [stats, setStats] = useState({
    totalViews: 0,
    totalSaves: 0,
    totalShares: 0,
    activeCampaigns: 0,
  });

  // Ekrana her dönüşte kampanyaları ve şubeleri yeniden yükle
  useFocusEffect(
    useCallback(() => {
      fetchMyCampaigns();
      fetchMyBranches();
    }, [])
  );

  const fetchMyCampaigns = async () => {
    try {
      setLoading(true);
      const response = await api.get('/campaigns/my-campaigns');
      const campaignsList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setCampaigns(campaignsList);
      
      // Calculate stats
      const totalViews = campaignsList.reduce((sum, c) => sum + (c.views_count || 0), 0);
      const totalSaves = campaignsList.reduce((sum, c) => sum + (c.saves_count || 0), 0);
      const totalShares = campaignsList.reduce((sum, c) => sum + (c.shares_count || 0), 0);
      const activeCampaigns = campaignsList.filter(c => c.is_active).length;
      
      setStats({
        totalViews,
        totalSaves,
        totalShares,
        activeCampaigns,
      });
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      Alert.alert('Hata', 'Kampanyalar yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchMyBranches = async () => {
    try {
      const response = await api.get('/brand-locations', {
        params: {
          populate: ['brand'],
        },
      });
      const branchList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setBranches(branchList);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const handleDeleteBranch = (branch) => {
    Alert.alert(
      'Şubeyi Sil',
      `"${branch.name}" şubesini silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/brand-locations/${branch.documentId || branch.id}`);
              Alert.alert('Başarılı', 'Şube silindi');
              fetchMyBranches();
            } catch (error) {
              console.error('Delete branch error:', error);
              Alert.alert('Hata', 'Şube silinirken bir hata oluştu');
            }
          },
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMyCampaigns();
    fetchMyBranches();
  };

  const handleDeleteCampaign = (campaign) => {
    Alert.alert(
      'Kampanyayı Sil',
      `"${campaign.title}" kampanyasını silmek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/campaigns/${campaign.documentId || campaign.id}`);
              Alert.alert('Başarılı', 'Kampanya silindi');
              fetchMyCampaigns();
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('Hata', 'Kampanya silinirken bir hata oluştu');
            }
          },
        },
      ]
    );
  };

  const handleEditCampaign = (campaign) => {
    navigation.navigate('CreateCampaign', { campaign });
  };

  const handleViewCampaign = (campaign) => {
    navigation.navigate('CampaignDetail', { campaignId: campaign.documentId || campaign.id });
  };

  // Kampanya sayıları
  const activeCampaignCount = campaigns.filter(c => {
    const isExpired = c.end_date && new Date(c.end_date) < new Date(new Date().toISOString().split('T')[0]);
    return !isExpired && c.is_active;
  }).length;
  const expiredCampaignCount = campaigns.filter(c => {
    const isExpired = c.end_date && new Date(c.end_date) < new Date(new Date().toISOString().split('T')[0]);
    return isExpired;
  }).length;
  const inactiveCampaignCount = campaigns.filter(c => {
    const isExpired = c.end_date && new Date(c.end_date) < new Date(new Date().toISOString().split('T')[0]);
    return !isExpired && !c.is_active;
  }).length;

  if (!user?.is_brand_owner) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <TrendingUp size={64} color="#d1d5db" />
          <Text style={styles.emptyTitle}>Marka Sahibi Değilsiniz</Text>
          <Text style={styles.emptyText}>
            Dashboard'a erişmek için marka sahibi olmanız gerekmektedir.
          </Text>
        </View>
      </View>
    );
  }

  // Kampanya kartı render
  const renderCampaignItem = ({ item: campaign }) => {
    const isExpired = campaign.end_date && new Date(campaign.end_date) < new Date(new Date().toISOString().split('T')[0]);
    const statusLabel = isExpired ? 'Süresi Dolmuş' : (campaign.is_active ? 'Aktif' : 'Pasif');
    const isActive = !isExpired && campaign.is_active;

    return (
      <View style={[styles.listCard, isExpired && styles.listCardExpired]}>
        <TouchableOpacity
          onPress={() => {
            setCampaignsModalVisible(false);
            setTimeout(() => handleViewCampaign(campaign), 300);
          }}
          style={styles.listCardContent}
          activeOpacity={0.7}
        >
          <Image
            source={{
              uri: getImageUrl(
                campaign.image?.url ||
                campaign.image?.formats?.small?.url ||
                campaign.image_url
              ),
            }}
            style={[styles.listCardImage, isExpired && { opacity: 0.5 }]}
          />
          <View style={styles.listCardInfo}>
            <View style={styles.listCardHeader}>
              <Text style={[styles.listCardTitle, isExpired && { color: '#9ca3af' }]} numberOfLines={2}>
                {campaign.title}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  isExpired ? styles.statusExpired : isActive ? styles.statusActive : styles.statusInactive,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    isExpired ? styles.statusExpiredText : isActive ? styles.statusActiveText : styles.statusInactiveText,
                  ]}
                >
                  {statusLabel}
                </Text>
              </View>
            </View>

            <View style={styles.listCardStats}>
              <View style={styles.listCardStat}>
                <Eye size={14} color="#6b7280" />
                <Text style={styles.listCardStatText}>{campaign.views_count || 0}</Text>
              </View>
              <View style={styles.listCardStat}>
                <Heart size={14} color="#6b7280" />
                <Text style={styles.listCardStatText}>{campaign.saves_count || 0}</Text>
              </View>
            </View>

            <Text style={styles.listCardDates}>
              {new Date(campaign.start_date).toLocaleDateString('tr-TR')} - {new Date(campaign.end_date).toLocaleDateString('tr-TR')}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.listCardActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => {
              setCampaignsModalVisible(false);
              setTimeout(() => handleEditCampaign(campaign), 300);
            }}
          >
            <Edit3 size={16} color="#3b82f6" />
            <Text style={styles.editButtonText}>Düzenle</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteCampaign(campaign)}
          >
            <Trash2 size={16} color="#ef4444" />
            <Text style={styles.deleteButtonText}>Sil</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Şube kartı render
  const renderBranchItem = ({ item: branch }) => (
    <View style={styles.listCard}>
      <TouchableOpacity
        style={styles.branchListContent}
        onPress={() => {
          setBranchesModalVisible(false);
          setTimeout(() => navigation.navigate('BranchDetail', { location: branch }), 300);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.branchIconWrap}>
          <MapPin size={20} color="#f97316" />
        </View>
        <View style={styles.branchListInfo}>
          <Text style={styles.branchListName} numberOfLines={1}>{branch.name}</Text>
          <Text style={styles.branchListAddress} numberOfLines={1}>
            {branch.district}, {branch.city}
          </Text>
        </View>
        <ChevronRight size={18} color="#9ca3af" />
      </TouchableOpacity>
      <View style={styles.listCardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => {
            setBranchesModalVisible(false);
            setTimeout(() => navigation.navigate('AddBranch', { branch }), 300);
          }}
        >
          <Edit3 size={16} color="#3b82f6" />
          <Text style={styles.editButtonText}>Düzenle</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteBranch(branch)}
        >
          <Trash2 size={16} color="#ef4444" />
          <Text style={styles.deleteButtonText}>Sil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f97316" />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>Kampanyalarınızı yönetin</Text>
          </View>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('CreateCampaign')}
          >
            <Plus size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#dbeafe' }]}>
              <Eye size={20} color="#3b82f6" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>{stats.totalViews}</Text>
              <Text style={styles.statLabel}>Görüntülenme</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#fce7f3' }]}>
              <Heart size={20} color="#ec4899" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>{stats.totalSaves}</Text>
              <Text style={styles.statLabel}>Kaydetme</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#d1fae5' }]}>
              <Share2 size={20} color="#10b981" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>{stats.totalShares}</Text>
              <Text style={styles.statLabel}>Paylaşım</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#e9d5ff' }]}>
              <TrendingUp size={20} color="#a855f7" />
            </View>
            <View style={styles.statTextContainer}>
              <Text style={styles.statValue}>{stats.activeCampaigns}</Text>
              <Text style={styles.statLabel}>Aktif</Text>
            </View>
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.summarySection}>
          {/* Kampanyalar Kartı */}
          {loading ? (
            <CampaignCardSkeleton />
          ) : (
            <TouchableOpacity
              style={styles.summaryCard}
              onPress={() => {
                if (campaigns.length > 0) {
                  setCampaignsModalVisible(true);
                } else {
                  navigation.navigate('CreateCampaign');
                }
              }}
              activeOpacity={0.7}
            >
              <View style={styles.summaryCardLeft}>
                <View style={[styles.summaryIconBox, { backgroundColor: '#eef2ff' }]}>
                  <Megaphone size={24} color="#f97316" />
                </View>
                <View style={styles.summaryCardInfo}>
                  <Text style={styles.summaryCardTitle}>Kampanyalarım</Text>
                  <Text style={styles.summaryCardCount}>
                    {campaigns.length === 0
                      ? 'Henüz kampanya yok'
                      : `${campaigns.length} kampanya`}
                  </Text>
                  {campaigns.length > 0 && (
                    <View style={styles.summaryBadgesRow}>
                      {activeCampaignCount > 0 && (
                        <View style={[styles.summaryBadge, { backgroundColor: '#d1fae5' }]}>
                          <Text style={[styles.summaryBadgeText, { color: '#10b981' }]}>
                            {activeCampaignCount} Aktif
                          </Text>
                        </View>
                      )}
                      {inactiveCampaignCount > 0 && (
                        <View style={[styles.summaryBadge, { backgroundColor: '#fee2e2' }]}>
                          <Text style={[styles.summaryBadgeText, { color: '#ef4444' }]}>
                            {inactiveCampaignCount} Pasif
                          </Text>
                        </View>
                      )}
                      {expiredCampaignCount > 0 && (
                        <View style={[styles.summaryBadge, { backgroundColor: '#f3f4f6' }]}>
                          <Text style={[styles.summaryBadgeText, { color: '#6b7280' }]}>
                            {expiredCampaignCount} Süresi Dolmuş
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              </View>
              <ChevronRight size={22} color="#9ca3af" />
            </TouchableOpacity>
          )}

          {/* Şubeler Kartı */}
          <TouchableOpacity
            style={styles.summaryCard}
            onPress={() => {
              if (branches.length > 0) {
                setBranchesModalVisible(true);
              } else {
                navigation.navigate('AddBranch');
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.summaryCardLeft}>
              <View style={[styles.summaryIconBox, { backgroundColor: '#fef3c7' }]}>
                <Store size={24} color="#f59e0b" />
              </View>
              <View style={styles.summaryCardInfo}>
                <Text style={styles.summaryCardTitle}>Şubelerim</Text>
                <Text style={styles.summaryCardCount}>
                  {branches.length === 0
                    ? 'Henüz şube yok'
                    : `${branches.length} şube`}
                </Text>
                {branches.length > 0 && (
                  <View style={styles.summaryBadgesRow}>
                    <View style={[styles.summaryBadge, { backgroundColor: '#eef2ff' }]}>
                      <Text style={[styles.summaryBadgeText, { color: '#f97316' }]}>
                        {branches.length} Kayıtlı
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>
            <ChevronRight size={22} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.quickActionsTitle}>Hızlı İşlemler</Text>
          <View style={styles.quickActionsRow}>
            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => navigation.navigate('CreateCampaign')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#eef2ff' }]}>
                <Plus size={20} color="#f97316" />
              </View>
              <Text style={styles.quickActionText}>Yeni Kampanya</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => navigation.navigate('AddBranch')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#fef3c7' }]}>
                <MapPin size={20} color="#f59e0b" />
              </View>
              <Text style={styles.quickActionText}>Yeni Şube</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Kampanyalar Modal */}
      <Modal
        visible={campaignsModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCampaignsModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Kampanyalarım ({campaigns.length})</Text>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setCampaignsModalVisible(false)}
            >
              <X size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.modalAddBtn}
            onPress={() => {
              setCampaignsModalVisible(false);
              setTimeout(() => navigation.navigate('CreateCampaign'), 300);
            }}
          >
            <Plus size={18} color="#f97316" />
            <Text style={styles.modalAddBtnText}>Yeni Kampanya Oluştur</Text>
          </TouchableOpacity>

          {campaigns.length === 0 ? (
            <View style={styles.modalEmpty}>
              <Calendar size={48} color="#d1d5db" />
              <Text style={styles.modalEmptyTitle}>Henüz Kampanya Yok</Text>
              <Text style={styles.modalEmptyText}>İlk kampanyanızı oluşturarak başlayın</Text>
            </View>
          ) : (
            <FlatList
              data={campaigns}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderCampaignItem}
              contentContainerStyle={styles.modalList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </Modal>

      {/* Şubeler Modal */}
      <Modal
        visible={branchesModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setBranchesModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Şubelerim ({branches.length})</Text>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setBranchesModalVisible(false)}
            >
              <X size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.modalAddBtn}
            onPress={() => {
              setBranchesModalVisible(false);
              setTimeout(() => navigation.navigate('AddBranch'), 300);
            }}
          >
            <Plus size={18} color="#f97316" />
            <Text style={styles.modalAddBtnText}>Yeni Şube Ekle</Text>
          </TouchableOpacity>

          {branches.length === 0 ? (
            <View style={styles.modalEmpty}>
              <Store size={48} color="#d1d5db" />
              <Text style={styles.modalEmptyTitle}>Henüz Şube Yok</Text>
              <Text style={styles.modalEmptyText}>İlk şubenizi ekleyerek başlayın</Text>
            </View>
          ) : (
            <FlatList
              data={branches}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderBranchItem}
              contentContainerStyle={styles.modalList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </Modal>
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
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  createButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 48) / 2,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },

  // Summary Section
  summarySection: {
    paddingHorizontal: 16,
    paddingTop: 20,
    gap: 12,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  summaryCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  summaryIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  summaryCardInfo: {
    flex: 1,
  },
  summaryCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
  },
  summaryCardCount: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  summaryBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  summaryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  summaryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Quick Actions
  quickActionsSection: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 12,
    backgroundColor: '#eef2ff',
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e0e7ff',
    borderStyle: 'dashed',
  },
  modalAddBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f97316',
  },
  modalList: {
    padding: 16,
    paddingBottom: 40,
  },
  modalEmpty: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  modalEmptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginTop: 16,
  },
  modalEmptyText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },

  // List Card (modal içi kartlar)
  listCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    overflow: 'hidden',
  },
  listCardExpired: {
    opacity: 0.6,
    borderColor: '#e5e7eb',
  },
  listCardContent: {
    flexDirection: 'row',
  },
  listCardImage: {
    width: 90,
    height: 110,
    backgroundColor: '#f3f4f6',
  },
  listCardInfo: {
    flex: 1,
    padding: 12,
  },
  listCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  listCardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginRight: 8,
  },
  listCardStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 6,
  },
  listCardStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  listCardStatText: {
    fontSize: 13,
    color: '#6b7280',
  },
  listCardDates: {
    fontSize: 11,
    color: '#9ca3af',
  },
  listCardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },

  // Branch list (modal içi)
  branchListContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  branchIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  branchListInfo: {
    flex: 1,
  },
  branchListName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
  },
  branchListAddress: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },

  // Status Badges
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusActive: {
    backgroundColor: '#d1fae5',
  },
  statusInactive: {
    backgroundColor: '#fee2e2',
  },
  statusExpired: {
    backgroundColor: '#f3f4f6',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusActiveText: {
    color: '#10b981',
  },
  statusInactiveText: {
    color: '#ef4444',
  },
  statusExpiredText: {
    color: '#6b7280',
  },

  // Action buttons (shared)
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  editButton: {
    borderRightWidth: 1,
    borderRightColor: '#f3f4f6',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3b82f6',
  },
  deleteButton: {},
  deleteButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ef4444',
  },

  // Empty states
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
