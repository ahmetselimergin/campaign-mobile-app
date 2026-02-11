import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { ArrowLeft, MapPin, Navigation, Map } from 'lucide-react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCATION_SETTINGS_KEY = 'location_settings';

export default function LocationSettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    enableLocation: true,
    autoDetect: true,
    showNearby: true,
    shareLocation: false,
  });
  const [currentLocation, setCurrentLocation] = useState('Konum alınıyor...');

  useEffect(() => {
    loadSettings();
    getCurrentLocation();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(LOCATION_SETTINGS_KEY);
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem(LOCATION_SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Hata', 'Ayarlar kaydedilirken bir hata oluştu');
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setCurrentLocation('Konum izni verilmedi');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address && address.length > 0) {
        const currentAddress = address[0];
        const district = currentAddress.district || currentAddress.subregion || '';
        const city = currentAddress.city || currentAddress.region || '';
        setCurrentLocation(district && city ? `${district}, ${city}` : 'Adres bulunamadı');
      }
    } catch (error) {
      console.error('Error getting location:', error);
      setCurrentLocation('Konum alınamadı');
    }
  };

  const toggleSetting = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    
    if (key === 'enableLocation' && !newSettings.enableLocation) {
      // Konum devre dışı bırakılırsa diğer seçenekleri de kapat
      newSettings.autoDetect = false;
      newSettings.showNearby = false;
    }
    
    saveSettings(newSettings);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Konum Ayarları</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Location */}
        <View style={styles.locationCard}>
          <View style={[styles.iconContainer, { backgroundColor: '#dbeafe' }]}>
            <MapPin size={24} color="#3b82f6" />
          </View>
          <View style={styles.locationInfo}>
            <Text style={styles.locationLabel}>Mevcut Konumunuz</Text>
            <Text style={styles.locationText}>{currentLocation}</Text>
          </View>
          <TouchableOpacity onPress={getCurrentLocation} style={styles.refreshButton}>
            <Navigation size={20} color="#f97316" />
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Konum İzinleri</Text>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#d1fae5' }]}>
                <MapPin size={24} color="#10b981" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Konumu Etkinleştir</Text>
                <Text style={styles.settingDescription}>
                  Yakınımdaki kampanyaları görmek için konumumu kullan
                </Text>
              </View>
            </View>
            <Switch
              value={settings.enableLocation}
              onValueChange={() => toggleSetting('enableLocation')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={[styles.settingCard, !settings.enableLocation && styles.disabledCard]}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#e0e7ff' }]}>
                <Navigation size={24} color="#6366f1" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Otomatik Konum Algılama</Text>
                <Text style={styles.settingDescription}>
                  Konumumu otomatik olarak algıla ve güncelle
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoDetect}
              onValueChange={() => toggleSetting('autoDetect')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
              disabled={!settings.enableLocation}
            />
          </View>

          <View style={[styles.settingCard, !settings.enableLocation && styles.disabledCard]}>
            <View style={styles.settingContent}>
              <View style={[styles.settingIcon, { backgroundColor: '#fef3c7' }]}>
                <Map size={24} color="#f59e0b" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Yakınımdaki Kampanyaları Göster</Text>
                <Text style={styles.settingDescription}>
                  Ana sayfada yakınımdaki kampanyaları öncelikle göster
                </Text>
              </View>
            </View>
            <Switch
              value={settings.showNearby}
              onValueChange={() => toggleSetting('showNearby')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
              disabled={!settings.enableLocation}
            />
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Konum bilgileriniz yalnızca size uygun kampanyaları göstermek için kullanılır.
            Konumunuz hiçbir zaman üçüncü taraflarla paylaşılmaz.
          </Text>
        </View>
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
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  refreshButton: {
    padding: 8,
  },
  settingsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  settingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  disabledCard: {
    opacity: 0.5,
  },
  settingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  settingIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  infoCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 40,
  },
  infoText: {
    fontSize: 13,
    color: '#3b82f6',
    lineHeight: 20,
    textAlign: 'center',
  },
});

