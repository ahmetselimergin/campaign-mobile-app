import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Trash2 } from 'lucide-react-native';
import api from '../../services/api';
import CampaignDetailModal from '../../components/CampaignDetailModal';

export default function MyBrandScreen({ navigation }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [isCreateMode, setIsCreateMode] = useState(false);

  const fetchMyCampaigns = async () => {
    try {
      setLoading(true);
      // Use custom endpoint to get user's campaigns with all relations
      // Note: populate param is not needed for custom endpoint, it's handled in controller
      // Token is automatically added by API interceptor
      const response = await api.get('/campaigns/my-campaigns');
      
      // Custom endpoint returns array directly (not wrapped in data)
      // Response interceptor should not normalize custom endpoints
      const campaignList = Array.isArray(response.data) ? response.data : [];
      setCampaigns(campaignList);
    } catch (error) {
      console.error('Error fetching my campaigns:', error);
      console.error('Error details:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      if (error.response?.status === 401) {
        Alert.alert('Hata', 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.');
      } else if (error.response?.status === 404) {
        Alert.alert('Hata', 'Endpoint bulunamadı. Lütfen Strapi\'yi yeniden başlatın.');
      } else {
        Alert.alert('Hata', 'Kampanyalar yüklenemedi');
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchMyCampaigns();
    }, [])
  );

  const handleDelete = (documentId) => {
    Alert.alert(
      'Sil',
      'Bu kampanyayı silmek istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { 
          text: 'Sil', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/campaigns/${documentId}`);
              Alert.alert('Başarılı', 'Kampanya silindi');
              fetchMyCampaigns();
            } catch (error) {
              console.error('Delete error:', error);
              console.error('Error response:', error.response?.data);
              Alert.alert('Hata', error.response?.data?.error?.message || 'Silme işlemi başarısız');
            }
          }
        },
      ]
    );
  };

  const handleCreatePress = () => {
    setIsCreateMode(true);
    setSelectedCampaign(null); 
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => {
        setIsCreateMode(false);
        setSelectedCampaign(item);
      }}
    >
      <View style={styles.cardContent}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.date}>
          {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
        </Text>
        <View style={styles.statsRow}>
          <Text style={styles.stat}>👁️ {item.views_count || 0}</Text>
          <Text style={styles.stat}>🔗 {item.shares_count || 0}</Text>
        </View>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={(e) => {
            e.stopPropagation(); // Prevent opening detail modal when clicking delete
            handleDelete(item.documentId);
          }}
        >
          <Trash2 color="#ef4444" size={20} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Markam</Text>
        <Text style={styles.headerSubtitle}>Kampanyalarınızı yönetin</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#f97316" />
        </View>
      ) : (
        <FlatList
          data={campaigns}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Henüz kampanya oluşturmadınız</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab}
        onPress={handleCreatePress}
      >
        <Plus color="#fff" size={24} />
      </TouchableOpacity>

      {/* Campaign Detail/Edit/Create Modal */}
      <CampaignDetailModal
        visible={!!selectedCampaign || isCreateMode}
        campaign={selectedCampaign}
        isCreateMode={isCreateMode}
        onClose={() => {
            setSelectedCampaign(null);
            setIsCreateMode(false);
        }}
        isEditable={true} // Always editable in MyBrand screen
        onUpdate={() => {
            fetchMyCampaigns();
            setSelectedCampaign(null);
            setIsCreateMode(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  list: {
    padding: 16,
    paddingBottom: 100, // Space for FAB
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
  },
  stat: {
    fontSize: 12,
    color: '#4b5563',
    marginRight: 12,
  },
  actions: {
    flexDirection: 'row',
    paddingLeft: 16,
  },
  actionButton: {
    padding: 8,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 1000,
  },
});
