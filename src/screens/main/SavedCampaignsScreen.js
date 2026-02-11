import React, { useState, useRef, useCallback } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  Dimensions, Image, ActivityIndicator, Linking, Platform, TextInput, ScrollView
} from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import {
  MapPin, Navigation, Phone, Clock, ChevronDown, ChevronUp,
  Search, X, List, Map as MapIcon, Store, ArrowLeft
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { getBrandLocations, calculateDistance, formatDistance, isLocationOpen, getTodayHours } from '../../services/locationService';
import { getImageUrl } from '../../services/api';

const { width, height } = Dimensions.get('window');

const INITIAL_REGION = {
  latitude: 39.9334,
  longitude: 32.8597,
  latitudeDelta: 8,
  longitudeDelta: 8,
};

export default function BranchesScreen({ navigation }) {
  const [locations, setLocations] = useState([]);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [cities, setCities] = useState([]);
  const [showCityFilter, setShowCityFilter] = useState(false);
  const mapRef = useRef(null);

  // Ekrana her dönüşte şubeleri yeniden yükle
  useFocusEffect(
    useCallback(() => {
      fetchLocations();
      getUserLocation();
    }, [])
  );

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Location error:', error);
    }
  };

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const data = await getBrandLocations();
      setLocations(data);
      setFilteredLocations(data);

      // Extract unique cities
      const uniqueCities = [...new Set(data.map(loc => loc.city).filter(Boolean))].sort();
      setCities(uniqueCities);
    } catch (error) {
      console.error('Fetch locations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((text) => {
    setSearchQuery(text);
    filterLocations(text, selectedCity);
  }, [selectedCity, locations]);

  const handleCityFilter = useCallback((city) => {
    const newCity = city === selectedCity ? null : city;
    setSelectedCity(newCity);
    setShowCityFilter(false);
    filterLocations(searchQuery, newCity);
  }, [selectedCity, searchQuery, locations]);

  const filterLocations = (query, city) => {
    let filtered = [...locations];

    if (city) {
      filtered = filtered.filter(loc => loc.city === city);
    }

    if (query.trim()) {
      const lower = query.toLowerCase();
      filtered = filtered.filter(loc =>
        loc.name?.toLowerCase().includes(lower) ||
        loc.brand?.name?.toLowerCase().includes(lower) ||
        loc.city?.toLowerCase().includes(lower) ||
        loc.district?.toLowerCase().includes(lower) ||
        loc.address?.toLowerCase().includes(lower)
      );
    }

    // Sort by distance if user location is available
    if (userLocation) {
      filtered = filtered.map(loc => ({
        ...loc,
        distance: calculateDistance(
          userLocation.latitude, userLocation.longitude,
          parseFloat(loc.latitude), parseFloat(loc.longitude)
        )
      })).sort((a, b) => a.distance - b.distance);
    }

    setFilteredLocations(filtered);
  };

  const handleMarkerPress = (location) => {
    setSelectedLocation(location);
  };

  const handleNavigate = (location) => {
    const lat = parseFloat(location.latitude);
    const lng = parseFloat(location.longitude);
    const label = encodeURIComponent(location.name || location.brand?.name || 'Şube');

    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
    });

    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
    });
  };

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const focusOnLocation = (location) => {
    setSelectedLocation(location);
    if (viewMode === 'list') {
      setViewMode('map');
    }
    setTimeout(() => {
      mapRef.current?.animateToRegion({
        latitude: parseFloat(location.latitude),
        longitude: parseFloat(location.longitude),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }, 100);
  };

  const renderLocationCard = ({ item }) => {
    const isOpen = isLocationOpen(item.working_hours);
    const todayHours = getTodayHours(item.working_hours);
    const logoUrl = item.brand?.logo ? getImageUrl(item.brand.logo) : null;

    return (
    <TouchableOpacity 
        style={[
          styles.locationCard, 
          viewMode === 'list' && styles.locationCardList,
          selectedLocation?.id === item.id && styles.locationCardSelected,
        ]}
        onPress={() => focusOnLocation(item)}
        activeOpacity={0.7}
      >
        <View style={styles.locationCardContent}>
          {/* Brand Logo */}
          <View style={styles.brandLogoContainer}>
            {logoUrl ? (
              <Image source={{ uri: logoUrl }} style={styles.brandLogo} />
            ) : (
              <View style={styles.brandLogoPlaceholder}>
                <Store size={24} color="#9ca3af" />
        </View>
      )}
        </View>
        
          {/* Info */}
          <View style={styles.locationInfo}>
            <Text style={styles.locationName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.brandName} numberOfLines={1}>{item.brand?.name}</Text>
            <View style={styles.locationMeta}>
              <MapPin size={12} color="#9ca3af" />
              <Text style={styles.locationAddress} numberOfLines={1}>
                {item.district}, {item.city}
              </Text>
            </View>
            <View style={styles.locationMetaRow}>
              {isOpen !== null && (
                <View style={[styles.statusBadge, isOpen ? styles.openBadge : styles.closedBadge]}>
                  <Text style={[styles.statusText, isOpen ? styles.openText : styles.closedText]}>
                    {isOpen ? 'Açık' : 'Kapalı'}
            </Text>
          </View>
              )}
              {item.distance !== undefined && (
                <Text style={styles.distanceText}>
                  📍 {formatDistance(item.distance)}
                </Text>
              )}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.locationActions}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleNavigate(item)}
            >
              <Navigation size={18} color="#f97316" />
            </TouchableOpacity>
            {item.phone && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleCall(item.phone)}
              >
                <Phone size={18} color="#10b981" />
              </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
  };

  const renderMapCallout = (location) => {
    const isOpen = isLocationOpen(location.working_hours);
    return (
      <Callout
        tooltip
        onPress={() => navigation.navigate('BranchDetail', { location })}
      >
        <View style={styles.calloutContainer}>
          <Text style={styles.calloutTitle} numberOfLines={1}>{location.name}</Text>
          <Text style={styles.calloutBrand}>{location.brand?.name}</Text>
          <Text style={styles.calloutAddress} numberOfLines={2}>
            {location.address || `${location.district}, ${location.city}`}
          </Text>
          {isOpen !== null && (
            <Text style={[styles.calloutStatus, { color: isOpen ? '#10b981' : '#ef4444' }]}>
              {isOpen ? '● Açık' : '● Kapalı'}
            </Text>
          )}
          <Text style={styles.calloutHint}>Detaylar için dokun →</Text>
        </View>
      </Callout>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>Şubeler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Şubeler</Text>
            <Text style={styles.headerSubtitle}>{filteredLocations.length} şube bulundu</Text>
          </View>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'map' && styles.toggleBtnActive]}
              onPress={() => setViewMode('map')}
            >
              <MapIcon size={18} color={viewMode === 'map' ? '#fff' : '#6b7280'} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]}
              onPress={() => setViewMode('list')}
            >
              <List size={18} color={viewMode === 'list' ? '#fff' : '#6b7280'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={18} color="#9ca3af" />
          <TextInput
            style={styles.searchInput}
            placeholder="Şube, marka veya konum ara..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <X size={18} color="#9ca3af" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* City Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityFilterContainer}>
          <TouchableOpacity
            style={[styles.cityChip, !selectedCity && styles.cityChipActive]}
            onPress={() => handleCityFilter(null)}
          >
            <Text style={[styles.cityChipText, !selectedCity && styles.cityChipTextActive]}>Tümü</Text>
          </TouchableOpacity>
          {cities.map(city => (
            <TouchableOpacity
              key={city}
              style={[styles.cityChip, selectedCity === city && styles.cityChipActive]}
              onPress={() => handleCityFilter(city)}
            >
              <Text style={[styles.cityChipText, selectedCity === city && styles.cityChipTextActive]}>{city}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      {/* Map View */}
      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={userLocation ? {
              ...userLocation,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            } : INITIAL_REGION}
            showsUserLocation
            showsMyLocationButton
          >
            {filteredLocations.map((location) => {
              const lat = parseFloat(location.latitude);
              const lng = parseFloat(location.longitude);
              if (isNaN(lat) || isNaN(lng)) return null;

              return (
                <Marker
                  key={location.id || location.documentId}
                  coordinate={{ latitude: lat, longitude: lng }}
                  title={location.name}
                  description={`${lat.toFixed(6)}, ${lng.toFixed(6)}`}
                  onPress={() => handleMarkerPress(location)}
                  pinColor={selectedLocation?.id === location.id ? '#f97316' : '#ef4444'}
                >
                  {renderMapCallout(location)}
                </Marker>
              );
            })}
          </MapView>

          {/* Bottom Location Cards */}
          {filteredLocations.length > 0 && (
            <View style={styles.bottomCards}>
              <FlatList
                data={filteredLocations}
                renderItem={renderLocationCard}
                keyExtractor={(item) => String(item.id || item.documentId)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.bottomCardsContent}
                snapToInterval={width * 0.8 + 12}
                decelerationRate="fast"
              />
            </View>
          )}
        </View>
      ) : (
        /* List View */
      <FlatList
          data={filteredLocations}
          renderItem={renderLocationCard}
          keyExtractor={(item) => String(item.id || item.documentId)}
        contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
              <Store size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>Şube Bulunamadı</Text>
              <Text style={styles.emptyText}>
                {searchQuery || selectedCity
                  ? 'Arama kriterlerinize uygun şube bulunamadı.'
                  : 'Henüz kayıtlı şube yok.'}
              </Text>
          </View>
        }
      />
      )}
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },

  // Header
  header: {
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 4,
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  toggleBtnActive: {
    backgroundColor: '#f97316',
  },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
    marginLeft: 10,
    paddingVertical: 0,
  },

  // City Filter
  cityFilterContainer: {
    marginBottom: 4,
  },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  cityChipActive: {
    backgroundColor: '#f97316',
  },
  cityChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  cityChipTextActive: {
    color: '#fff',
  },

  // Map
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },

  // Callout
  calloutContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    width: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  calloutBrand: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '600',
    marginBottom: 4,
  },
  calloutAddress: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
  },
  calloutStatus: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  calloutHint: {
    fontSize: 10,
    color: '#9ca3af',
    textAlign: 'right',
  },

  // Bottom Cards (Map View)
  bottomCards: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
  },
  bottomCardsContent: {
    paddingHorizontal: 20,
  },

  // Location Card
  locationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 10,
    marginRight: 12,
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  locationCardList: {
    width: '100%',
    marginRight: 0,
  },
  locationCardSelected: {
    borderColor: '#f97316',
    borderWidth: 2,
  },
  locationCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  brandLogoContainer: {
    marginRight: 12,
  },
  brandLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  brandLogoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2,
  },
  brandName: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '600',
    marginBottom: 4,
  },
  locationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  locationMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  openBadge: {
    backgroundColor: '#d1fae5',
  },
  closedBadge: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  openText: {
    color: '#10b981',
  },
  closedText: {
    color: '#ef4444',
  },
  distanceText: {
    fontSize: 11,
    color: '#6b7280',
  },
  locationActions: {
    gap: 8,
    marginLeft: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // List View
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },

  // Empty
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 80,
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
