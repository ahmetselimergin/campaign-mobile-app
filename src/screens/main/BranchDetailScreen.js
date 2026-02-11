import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Dimensions, Linking, Platform, FlatList
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import {
  ArrowLeft, MapPin, Navigation, Phone, Clock, Store,
  ChevronRight, Calendar, Tag
} from 'lucide-react-native';
import { getImageUrl } from '../../services/api';
import { isLocationOpen, getTodayHours, formatDistance, calculateDistance } from '../../services/locationService';
import api from '../../services/api';

const { width } = Dimensions.get('window');

const DAY_NAMES = {
  monday: 'Pazartesi',
  tuesday: 'Salı',
  wednesday: 'Çarşamba',
  thursday: 'Perşembe',
  friday: 'Cuma',
  saturday: 'Cumartesi',
  sunday: 'Pazar',
};

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function BranchDetailScreen({ route, navigation }) {
  const { location } = route.params;
  const [campaigns, setCampaigns] = useState([]);
  const [showAllHours, setShowAllHours] = useState(false);

  const isOpen = isLocationOpen(location.working_hours);
  const todayHours = getTodayHours(location.working_hours);
  const logoUrl = location.brand?.logo ? getImageUrl(location.brand.logo) : null;
  const imageUrl = location.image ? getImageUrl(location.image) : null;
  const lat = parseFloat(location.latitude);
  const lng = parseFloat(location.longitude);

  useEffect(() => {
    fetchBranchCampaigns();
  }, []);

  const fetchBranchCampaigns = async () => {
    try {
      const response = await api.get('/campaigns', {
        params: {
          'populate[brand][populate]': 'categories',
          'populate': 'image',
          'filters[brand][id][$eq]': location.brand?.id,
          'filters[is_active][$eq]': true,
          'publicationState': 'live',
        },
      });
      const data = response.data?.data || response.data || [];
      setCampaigns(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Fetch branch campaigns error:', error);
    }
  };

  const handleNavigate = () => {
    const label = encodeURIComponent(location.name || location.brand?.name || 'Şube');
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
    });

    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
    });
  };

  const handleCall = () => {
    if (location.phone) {
      Linking.openURL(`tel:${location.phone}`);
    }
  };

  const stripHtml = (html) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  };

  const renderCampaignItem = ({ item }) => {
    const campaignImage = item.image?.url || item.image?.formats?.small?.url;
    return (
      <TouchableOpacity
        style={styles.campaignCard}
        onPress={() => navigation.navigate('CampaignDetail', { campaignId: item.documentId || item.id })}
      >
        {campaignImage ? (
          <Image source={{ uri: getImageUrl(campaignImage) }} style={styles.campaignImage} />
        ) : (
          <View style={[styles.campaignImage, styles.campaignImagePlaceholder]}>
            <Tag size={20} color="#9ca3af" />
          </View>
        )}
        <View style={styles.campaignInfo}>
          <Text style={styles.campaignTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.campaignDesc} numberOfLines={1}>{stripHtml(item.description)}</Text>
          <View style={styles.campaignMeta}>
            {item.discount_code && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>%{item.discount_code}</Text>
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
        <ChevronRight size={20} color="#d1d5db" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>{location.name}</Text>
          {location.brand?.name && (
            <Text style={styles.headerSubtitle} numberOfLines={1}>{location.brand.name}</Text>
          )}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Map Preview */}
        <View style={styles.mapPreview}>
          {!isNaN(lat) && !isNaN(lng) ? (
            <MapView
              style={styles.mapPreviewMap}
              initialRegion={{
                latitude: lat,
                longitude: lng,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
              }}
              scrollEnabled={false}
              zoomEnabled={false}
              pitchEnabled={false}
              rotateEnabled={false}
            >
              <Marker coordinate={{ latitude: lat, longitude: lng }} />
            </MapView>
          ) : (
            <View style={styles.mapPlaceholder}>
              <MapPin size={40} color="#d1d5db" />
              <Text style={styles.mapPlaceholderText}>Konum bilgisi yok</Text>
            </View>
          )}
        </View>

        {/* Branch Info */}
        <View style={styles.infoSection}>
          {/* Şube Adı */}
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: '#eef2ff' }]}>
              <Store size={18} color="#f97316" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Şube</Text>
              <View style={styles.branchNameRow}>
                <Text style={styles.detailValue}>{location.name}</Text>
                {isOpen !== null && (
                  <View style={[styles.statusBadge, isOpen ? styles.openBadge : styles.closedBadge]}>
                    <Text style={[styles.statusText, isOpen ? styles.openText : styles.closedText]}>
                      {isOpen ? '● Açık' : '● Kapalı'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Address */}
          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: '#dbeafe' }]}>
              <MapPin size={18} color="#3b82f6" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Adres</Text>
              <Text style={styles.detailValue}>
                {location.address || `${location.district}, ${location.city}`}
              </Text>
            </View>
          </View>

          {/* Phone */}
          {location.phone && (
            <TouchableOpacity style={styles.detailRow} onPress={handleCall}>
              <View style={[styles.detailIcon, { backgroundColor: '#d1fae5' }]}>
                <Phone size={18} color="#10b981" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Telefon</Text>
                <Text style={[styles.detailValue, { color: '#f97316' }]}>{location.phone}</Text>
              </View>
              <ChevronRight size={18} color="#d1d5db" />
            </TouchableOpacity>
          )}

          {/* Working Hours */}
          <TouchableOpacity
            style={styles.detailRow}
            onPress={() => setShowAllHours(!showAllHours)}
          >
            <View style={[styles.detailIcon, { backgroundColor: '#fef3c7' }]}>
              <Clock size={18} color="#f59e0b" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Çalışma Saatleri</Text>
              <Text style={styles.detailValue}>{todayHours}</Text>
            </View>
            <ChevronRight
              size={18}
              color="#d1d5db"
              style={{ transform: [{ rotate: showAllHours ? '90deg' : '0deg' }] }}
            />
          </TouchableOpacity>

          {/* All Working Hours */}
          {showAllHours && location.working_hours && (
            <View style={styles.allHoursContainer}>
              {DAY_ORDER.map(day => {
                const hours = location.working_hours[day];
                const today = DAY_ORDER[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
                const isToday = day === today;
                return (
                  <View key={day} style={[styles.hourRow, isToday && styles.hourRowToday]}>
                    <Text style={[styles.hourDay, isToday && styles.hourDayToday]}>
                      {DAY_NAMES[day]}
                    </Text>
                    <Text style={[styles.hourTime, isToday && styles.hourTimeToday]}>
                      {hours?.closed ? 'Kapalı' : hours ? `${hours.open} - ${hours.close}` : '-'}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleNavigate}>
            <Navigation size={20} color="#fff" />
            <Text style={styles.primaryBtnText}>Yol Tarifi</Text>
          </TouchableOpacity>
          {location.phone && (
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleCall}>
              <Phone size={20} color="#f97316" />
              <Text style={styles.secondaryBtnText}>Ara</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Campaigns */}
        {campaigns.length > 0 && (
          <View style={styles.campaignsSection}>
            <Text style={styles.sectionTitle}>Bu Şubedeki Kampanyalar</Text>
            {campaigns.map((campaign) => (
              <View key={campaign.id || campaign.documentId}>
                {renderCampaignItem({ item: campaign })}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 2,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Map Preview
  mapPreview: {
    height: 200,
    backgroundColor: '#e5e7eb',
    position: 'relative',
  },
  mapPreviewMap: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapPlaceholderText: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 8,
  },

  // Info Section
  infoSection: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  branchNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  openBadge: {
    backgroundColor: '#d1fae5',
  },
  closedBadge: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  openText: {
    color: '#10b981',
  },
  closedText: {
    color: '#ef4444',
  },

  // Detail Rows
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f9fafb',
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
  },

  // Working Hours
  allHoursContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  hourRowToday: {
    backgroundColor: '#eef2ff',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginHorizontal: -10,
  },
  hourDay: {
    fontSize: 13,
    color: '#6b7280',
  },
  hourDayToday: {
    color: '#f97316',
    fontWeight: '700',
  },
  hourTime: {
    fontSize: 13,
    color: '#1f2937',
    fontWeight: '500',
  },
  hourTimeToday: {
    color: '#f97316',
    fontWeight: '700',
  },

  // Action Buttons
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f97316',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef2ff',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  secondaryBtnText: {
    color: '#f97316',
    fontSize: 16,
    fontWeight: '700',
  },

  // Campaigns Section
  campaignsSection: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  campaignCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  campaignImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  campaignImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  campaignInfo: {
    flex: 1,
    marginLeft: 12,
  },
  campaignTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  campaignDesc: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6,
  },
  campaignMeta: {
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
});

