import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { ArrowLeft, MapPin, ChevronDown, X, Clock, Search } from 'lucide-react-native';
import api from '../../services/api';
import { getCities, getDistricts, getCityCoordinates } from '../../data/turkeyLocations';
import { useAuth } from '../../context/AuthContext';

const { width, height } = Dimensions.get('window');

const DAYS = [
  { key: 'monday', label: 'Pazartesi' },
  { key: 'tuesday', label: 'Salı' },
  { key: 'wednesday', label: 'Çarşamba' },
  { key: 'thursday', label: 'Perşembe' },
  { key: 'friday', label: 'Cuma' },
  { key: 'saturday', label: 'Cumartesi' },
  { key: 'sunday', label: 'Pazar' },
];

export default function AddBranchScreen({ navigation, route }) {
  const { user } = useAuth();
  const editBranch = route?.params?.branch;
  const isEditing = !!editBranch;
  
  const mapRef = useRef(null);

  const [formData, setFormData] = useState({
    name: editBranch?.name || '',
    city: editBranch?.city || '',
    district: editBranch?.district || '',
    address: editBranch?.address || '',
    phone: editBranch?.phone || '',
    latitude: editBranch?.latitude || null,
    longitude: editBranch?.longitude || null,
  });

  const [workingHours, setWorkingHours] = useState(
    editBranch?.working_hours || DAYS.reduce((acc, day) => {
      acc[day.key] = { open: '09:00', close: '22:00', closed: false };
      return acc;
    }, {})
  );

  const [loading, setLoading] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [districtSearch, setDistrictSearch] = useState('');
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const [mapRegion, setMapRegion] = useState({
    latitude: formData.latitude || 39.9334,
    longitude: formData.longitude || 32.8597,
    latitudeDelta: formData.latitude ? 0.01 : 6,
    longitudeDelta: formData.longitude ? 0.01 : 6,
  });

  const cities = getCities();
  const districts = formData.city ? getDistricts(formData.city) : [];

  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(citySearch.toLowerCase())
  );

  const filteredDistricts = districts.filter(district =>
    district.toLowerCase().includes(districtSearch.toLowerCase())
  );

  // İl seçildiğinde haritayı o ile odakla
  const handleCitySelect = (city) => {
    const coords = getCityCoordinates(city);
    setFormData(prev => ({ ...prev, city, district: '' }));
    setShowCityModal(false);
    setCitySearch('');

    if (coords && mapRef.current) {
      const newRegion = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.15,
        longitudeDelta: 0.15,
      };
      setMapRegion(newRegion);
      mapRef.current.animateToRegion(newRegion, 500);
    }
  };

  const handleDistrictSelect = (district) => {
    setFormData(prev => ({ ...prev, district }));
    setShowDistrictModal(false);
    setDistrictSearch('');
  };

  // Haritadan konum seçme
  const handleMapPress = useCallback((event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setFormData(prev => ({ ...prev, latitude, longitude }));
  }, []);

  // Çalışma saati güncelleme
  const updateWorkingHour = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const toggleDayClosed = (day) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], closed: !prev[day].closed },
    }));
  };

  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert('Hata', 'Şube adı zorunludur');
      return;
    }
    if (!formData.city) {
      Alert.alert('Hata', 'İl seçimi zorunludur');
      return;
    }
    if (!formData.district) {
      Alert.alert('Hata', 'İlçe seçimi zorunludur');
      return;
    }
    if (!formData.address.trim()) {
      Alert.alert('Hata', 'Adres zorunludur');
      return;
    }
    if (!formData.latitude || !formData.longitude) {
      Alert.alert('Hata', 'Lütfen haritadan konum seçin');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        data: {
          name: formData.name,
          city: formData.city,
          district: formData.district,
          address: formData.address,
          phone: formData.phone,
          latitude: parseFloat(Number(formData.latitude).toFixed(8)),
          longitude: parseFloat(Number(formData.longitude).toFixed(8)),
          working_hours: workingHours,
          is_active: true,
          brand: user?.brand?.id || user?.brand?.documentId || null,
        },
      };

      if (isEditing) {
        await api.put(`/brand-locations/${editBranch.documentId || editBranch.id}`, payload);
        Alert.alert('Başarılı', 'Şube güncellendi', [
          { text: 'Tamam', onPress: () => navigation.goBack() },
        ]);
      } else {
        await api.post('/brand-locations', payload);
        Alert.alert('Başarılı', 'Şube eklendi', [
          { text: 'Tamam', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error('Save branch error:', error);
      Alert.alert('Hata', 'Şube kaydedilirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Dropdown Modal Component
  const DropdownModal = ({ visible, onClose, data, onSelect, searchValue, onSearchChange, title }) => (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
              <X size={22} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View style={styles.modalSearchContainer}>
            <Search size={18} color="#9ca3af" />
            <TextInput
              style={styles.modalSearchInput}
              placeholder="Ara..."
              value={searchValue}
              onChangeText={onSearchChange}
              autoFocus
            />
          </View>

          <FlatList
            data={data}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => onSelect(item)}
              >
                <Text style={styles.modalItemText}>{item}</Text>
              </TouchableOpacity>
            )}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.modalEmptyText}>Sonuç bulunamadı</Text>
            }
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Şubeyi Düzenle' : 'Yeni Şube Ekle'}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} scrollEnabled={scrollEnabled}>
        {/* Şube Adı */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Şube Adı *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            placeholder="Örn: Kadıköy Şubesi"
            placeholderTextColor="#9ca3af"
          />
        </View>

        {/* İl - İlçe */}
        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 6 }]}>
            <Text style={styles.label}>İl *</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setShowCityModal(true)}
            >
              <Text style={formData.city ? styles.dropdownText : styles.dropdownPlaceholder}>
                {formData.city || 'İl Seçin'}
              </Text>
              <ChevronDown size={18} color="#9ca3af" />
            </TouchableOpacity>
          </View>

          <View style={[styles.formGroup, { flex: 1, marginLeft: 6 }]}>
            <Text style={styles.label}>İlçe *</Text>
            <TouchableOpacity
              style={[styles.dropdown, !formData.city && styles.dropdownDisabled]}
              onPress={() => formData.city && setShowDistrictModal(true)}
              disabled={!formData.city}
            >
              <Text style={formData.district ? styles.dropdownText : styles.dropdownPlaceholder}>
                {formData.district || 'İlçe Seçin'}
              </Text>
              <ChevronDown size={18} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Adres */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Adres *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.address}
            onChangeText={(text) => setFormData(prev => ({ ...prev, address: text }))}
            placeholder="Mahalle, sokak, bina no..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Telefon */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Telefon</Text>
          <TextInput
            style={styles.input}
            value={formData.phone}
            onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
            placeholder="0(5XX) XXX XX XX"
            placeholderTextColor="#9ca3af"
            keyboardType="phone-pad"
          />
        </View>

        {/* Harita - Konum Seçimi */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Konum Seçin *</Text>
          <Text style={styles.helperText}>Haritaya dokunarak şubenizin konumunu belirleyin</Text>
          <View 
            style={styles.mapContainer}
            onTouchStart={() => setScrollEnabled(false)}
            onTouchEnd={() => setScrollEnabled(true)}
            onTouchCancel={() => setScrollEnabled(true)}
          >
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={mapRegion}
              onPress={handleMapPress}
              showsUserLocation
              scrollEnabled={true}
              zoomEnabled={true}
              pitchEnabled={true}
              rotateEnabled={true}
            >
              {formData.latitude && formData.longitude && (
                <Marker
                  coordinate={{
                    latitude: formData.latitude,
                    longitude: formData.longitude,
                  }}
                  draggable
                  onDragEnd={(e) => {
                    const { latitude, longitude } = e.nativeEvent.coordinate;
                    setFormData(prev => ({ ...prev, latitude, longitude }));
                  }}
                >
                  <View style={styles.markerContainer}>
                    <MapPin size={28} color="#f97316" fill="#f97316" />
                  </View>
                </Marker>
              )}
            </MapView>

            {formData.latitude && formData.longitude && (
              <View style={styles.coordsBadge}>
                <Text style={styles.coordsText}>
                  {formData.latitude.toFixed(5)}, {formData.longitude.toFixed(5)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Çalışma Saatleri */}
        <View style={styles.formGroup}>
          <View style={styles.sectionHeader}>
            <Clock size={18} color="#f97316" />
            <Text style={styles.sectionTitle}>Çalışma Saatleri</Text>
          </View>

          {DAYS.map((day) => (
            <View key={day.key} style={styles.dayRow}>
              <TouchableOpacity
                style={[
                  styles.dayLabel,
                  workingHours[day.key]?.closed && styles.dayLabelClosed,
                ]}
                onPress={() => toggleDayClosed(day.key)}
              >
                <Text
                  style={[
                    styles.dayLabelText,
                    workingHours[day.key]?.closed && styles.dayLabelTextClosed,
                  ]}
                >
                  {day.label}
                </Text>
              </TouchableOpacity>

              {workingHours[day.key]?.closed ? (
                <Text style={styles.closedText}>Kapalı</Text>
              ) : (
                <View style={styles.hoursRow}>
                  <TextInput
                    style={styles.timeInput}
                    value={workingHours[day.key]?.open || ''}
                    onChangeText={(text) => updateWorkingHour(day.key, 'open', text)}
                    placeholder="09:00"
                    placeholderTextColor="#9ca3af"
                    maxLength={5}
                  />
                  <Text style={styles.timeSeparator}>-</Text>
                  <TextInput
                    style={styles.timeInput}
                    value={workingHours[day.key]?.close || ''}
                    onChangeText={(text) => updateWorkingHour(day.key, 'close', text)}
                    placeholder="22:00"
                    placeholderTextColor="#9ca3af"
                    maxLength={5}
                  />
                </View>
              )}
            </View>
          ))}
          <Text style={styles.helperText}>Gün adına dokunarak kapalı/açık yapabilirsiniz</Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEditing ? 'Şubeyi Güncelle' : 'Şubeyi Kaydet'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* City Modal */}
      <DropdownModal
        visible={showCityModal}
        onClose={() => { setShowCityModal(false); setCitySearch(''); }}
        data={filteredCities}
        onSelect={handleCitySelect}
        searchValue={citySearch}
        onSearchChange={setCitySearch}
        title="İl Seçin"
      />

      {/* District Modal */}
      <DropdownModal
        visible={showDistrictModal}
        onClose={() => { setShowDistrictModal(false); setDistrictSearch(''); }}
        data={filteredDistricts}
        onSelect={handleDistrictSelect}
        searchValue={districtSearch}
        onSearchChange={setDistrictSearch}
        title="İlçe Seçin"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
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
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },

  // Dropdown
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#f9fafb',
  },
  dropdownDisabled: {
    backgroundColor: '#f3f4f6',
    opacity: 0.6,
  },
  dropdownText: {
    fontSize: 15,
    color: '#1f2937',
    flex: 1,
  },
  dropdownPlaceholder: {
    fontSize: 15,
    color: '#9ca3af',
    flex: 1,
  },

  // Map
  mapContainer: {
    marginTop: 8,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  map: {
    width: '100%',
    height: 280,
  },
  markerContainer: {
    backgroundColor: '#fff',
    padding: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f97316',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  coordsBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  coordsText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '500',
  },

  // Working Hours
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dayLabel: {
    width: 90,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
  },
  dayLabelClosed: {
    backgroundColor: '#fef2f2',
  },
  dayLabelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#16a34a',
  },
  dayLabelTextClosed: {
    color: '#ef4444',
  },
  closedText: {
    fontSize: 13,
    color: '#ef4444',
    fontWeight: '500',
    flex: 1,
    textAlign: 'center',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
    textAlign: 'center',
    width: 70,
  },
  timeSeparator: {
    marginHorizontal: 8,
    fontSize: 16,
    color: '#9ca3af',
    fontWeight: '600',
  },

  // Footer
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
  saveButton: {
    backgroundColor: '#f97316',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.7,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    gap: 8,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1f2937',
  },
  modalItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalItemText: {
    fontSize: 15,
    color: '#1f2937',
  },
  modalEmptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 20,
    fontSize: 14,
  },
});

