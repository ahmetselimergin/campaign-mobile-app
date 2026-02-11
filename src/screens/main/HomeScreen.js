import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import * as Location from 'expo-location';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import HomeHeader from '../../components/home/HomeHeader';
import CategorySection from '../../components/home/CategorySection';
import CategoryModal from '../../components/home/CategoryModal';
import FilterModal from '../../components/home/FilterModal';
import CampaignCard from '../../components/home/CampaignCard';
import { HeaderSkeleton, CategorySkeleton, CampaignCardSkeleton } from '../../components/SkeletonLoader';
import { 
  getCachedCampaigns, 
  cacheCampaigns, 
  getCachedCategories, 
  cacheCategories 
} from '../../services/cacheService';
import { getUnreadCount } from '../../services/notificationDataService';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [allCampaigns, setAllCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locationAddress, setLocationAddress] = useState('Konum alınıyor...');
  const [showAllCategoriesModal, setShowAllCategoriesModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [filters, setFilters] = useState({
    startDate: null,
    endDate: null,
    sortBy: 'newest',
    nearMe: false,
  });

  const fetchCategories = async () => {
    try {
      // Try to get from cache first
      const cachedData = await getCachedCategories();
      if (cachedData) {
        console.log('Using cached categories');
        setCategories(cachedData);
        return;
      }

      // If not in cache or expired, fetch from API
      const response = await api.get('/categories', {
        params: {
          'populate': '*',
        },
      });
      let categoryList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setCategories(categoryList);
      
      // Cache the data
      await cacheCategories(categoryList);
    } catch (error) {
      console.error('Error fetching categories:', error);
      
      // Try to use old cache even if expired
      const oldCache = await getCachedCategories();
      if (oldCache) {
        console.log('Using expired cache for categories (offline mode)');
        setCategories(oldCache);
      }
    }
  };

  const fetchCampaigns = async (categoryFilters = [], applySearch = true) => {
    try {
      setLoading(true);
      
      // Try to get from cache first (only if no filters)
      if (categoryFilters.length === 0) {
        const cachedData = await getCachedCampaigns();
        if (cachedData) {
          console.log('Using cached campaigns');
          setAllCampaigns(cachedData);
          setCampaigns(cachedData);
          setLoading(false);
          return;
        }
      }

      const today = new Date().toISOString().split('T')[0];
      const params = {
        'populate[brand][populate]': 'categories',
        'populate': 'image',
        'filters[is_active][$eq]': true,
        'filters[end_date][$gte]': today,
        'publicationState': 'live',
      };

      if (categoryFilters.length > 0) {
        params['filters[brand][categories][name][$in]'] = categoryFilters.join(',');
      }
      
      const response = await api.get('/campaigns', { params });
      let campaignList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setAllCampaigns(campaignList);
      
      // Cache the data (only if no filters)
      if (categoryFilters.length === 0) {
        await cacheCampaigns(campaignList);
      }
      
      // Eğer arama query'si varsa, onu da uygula
      if (applySearch && searchQuery.trim()) {
        const searchLower = searchQuery.toLowerCase();
        campaignList = campaignList.filter(campaign => {
          const title = campaign.title?.toLowerCase() || '';
          const description = campaign.description?.toLowerCase() || '';
          const brandName = campaign.brand?.name?.toLowerCase() || '';
          const categoryNames = campaign.brand?.categories?.map(cat => cat.name?.toLowerCase()).join(' ') || '';
          
          return (
            title.includes(searchLower) ||
            description.includes(searchLower) ||
            brandName.includes(searchLower) ||
            categoryNames.includes(searchLower)
          );
        });
      }
      
      setCampaigns(campaignList);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      console.error('Error details:', error.response?.data);
      
      // Try to use old cache even if expired (offline mode)
      if (categoryFilters.length === 0) {
        const oldCache = await getCachedCampaigns();
        if (oldCache) {
          console.log('Using expired cache for campaigns (offline mode)');
          setAllCampaigns(oldCache);
          setCampaigns(oldCache);
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    
    if (!text.trim()) {
      setCampaigns(allCampaigns);
      return;
    }

    const searchLower = text.toLowerCase();
    const filtered = allCampaigns.filter(campaign => {
      const title = campaign.title?.toLowerCase() || '';
      const description = campaign.description?.toLowerCase() || '';
      const brandName = campaign.brand?.name?.toLowerCase() || '';
      const categoryNames = campaign.brand?.categories?.map(cat => cat.name?.toLowerCase()).join(' ') || '';
      
      return (
        title.includes(searchLower) ||
        description.includes(searchLower) ||
        brandName.includes(searchLower) ||
        categoryNames.includes(searchLower)
      );
    });

    setCampaigns(filtered);
  };

  const fetchLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocationAddress('Konum izni verilmedi');
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    let address = await Location.reverseGeocodeAsync({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude
    });

    if (address && address.length > 0) {
      const currentAddress = address[0];
      const district = currentAddress.district || currentAddress.subregion || currentAddress.street || '';
      const city = currentAddress.city || currentAddress.region || '';
      
      let formattedAddress = '';
      if (district && city) {
        formattedAddress = `${district}, ${city}`;
      } else {
        formattedAddress = district || city || 'Bilinmeyen Konum';
      }
      setLocationAddress(formattedAddress);
    } else {
      setLocationAddress('Adres bulunamadı');
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchCampaigns();
    fetchLocation();
    loadUnreadCount();
  }, [user]);

  // Sayfa her açıldığında bildirim sayısını güncelle
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUnreadCount();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUnreadCount = async () => {
    const count = await getUnreadCount();
    setUnreadNotificationCount(count);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCampaigns(selectedCategories);
    fetchLocation();
  }, [selectedCategories]);

  const handleCategoryPress = (categoryName) => {
    let newSelectedCategories;
    if (selectedCategories.includes(categoryName)) {
      newSelectedCategories = selectedCategories.filter(cat => cat !== categoryName);
    } else {
      newSelectedCategories = [...selectedCategories, categoryName];
    }
    setSelectedCategories(newSelectedCategories);
    fetchCampaigns(newSelectedCategories);
  };

  const handleModalCategoryPress = (categoryName) => {
    let newSelectedCategories;
    if (selectedCategories.includes(categoryName)) {
      newSelectedCategories = selectedCategories.filter(cat => cat !== categoryName);
    } else {
      newSelectedCategories = [...selectedCategories, categoryName];
    }
    setSelectedCategories(newSelectedCategories);
  };

  const applyCategoryFilters = () => {
    fetchCampaigns(selectedCategories);
    setShowAllCategoriesModal(false);
  };

  const handleClearFilters = () => {
    setSelectedCategories([]);
  };

  const handleCampaignPress = (item) => {
    navigation.navigate('CampaignDetail', { campaignId: item.documentId });
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notifications');
  };

  const applyFilters = (newFilters) => {
    setFilters(newFilters);
    
    let filteredCampaigns = [...allCampaigns];
    
    // Date range filter
    if (newFilters.startDate) {
      filteredCampaigns = filteredCampaigns.filter(campaign => {
        const campaignStartDate = new Date(campaign.start_date);
        return campaignStartDate >= new Date(newFilters.startDate);
      });
    }
    
    if (newFilters.endDate) {
      filteredCampaigns = filteredCampaigns.filter(campaign => {
        const campaignEndDate = new Date(campaign.end_date);
        return campaignEndDate <= new Date(newFilters.endDate);
      });
    }
    
    // Sort
    switch (newFilters.sortBy) {
      case 'newest':
        filteredCampaigns.sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
        break;
      case 'oldest':
        filteredCampaigns.sort((a, b) => new Date(a.start_date) - new Date(b.start_date));
        break;
      case 'most_viewed':
        filteredCampaigns.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
        break;
      case 'most_saved':
        filteredCampaigns.sort((a, b) => (b.saves_count || 0) - (a.saves_count || 0));
        break;
    }
    
    setCampaigns(filteredCampaigns);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <HeaderSkeleton />
        <View style={styles.contentBody}>
          <CategorySkeleton />
          <CampaignCardSkeleton />
          <CampaignCardSkeleton />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f97316" />
        }
      >
        <HomeHeader 
          locationAddress={locationAddress} 
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onFilterPress={() => setShowFilterModal(true)}
          onNotificationPress={handleNotificationPress}
          unreadCount={unreadNotificationCount}
        />
        <View style={styles.contentBody}>
          <CategorySection 
            categories={categories}
            selectedCategories={selectedCategories}
            onCategoryPress={handleCategoryPress}
            onShowAllPress={() => setShowAllCategoriesModal(true)}
          />
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tüm Kampanyalar</Text>
          </View>
          {campaigns.length === 0 ? (
            <Text style={styles.noCampaignsText}>Gösterilecek kampanya bulunamadı.</Text>
          ) : (
            campaigns.map(campaign => (
              <CampaignCard 
                key={campaign.id} 
                campaign={campaign} 
                onPress={() => handleCampaignPress(campaign)} 
              />
            ))
          )}
        </View>
      </ScrollView>

      <CategoryModal
        visible={showAllCategoriesModal}
        onClose={() => setShowAllCategoriesModal(false)}
        categories={categories}
        selectedCategories={selectedCategories}
        onCategoryPress={handleModalCategoryPress}
        onApplyFilters={applyCategoryFilters}
        onClearFilters={handleClearFilters}
      />

      <FilterModal
        visible={showFilterModal}
        filters={filters}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={applyFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  contentBody: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  noCampaignsText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#6b7280',
  },
});
