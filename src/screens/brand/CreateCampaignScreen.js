import React, { useState, useEffect } from 'react';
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
  Image,
  Modal,
  FlatList
} from 'react-native';
import { ArrowLeft, ImageIcon, X, Upload, MapPin, Check, ChevronDown, Store, Calendar } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import api, { getImageUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CreateCampaignScreen({ navigation, route }) {
  const campaign = route.params?.campaign;
  const isEditMode = !!campaign;
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    discount_code: '',
  });
  const [imageId, setImageId] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Şube seçimi state'leri
  const [branches, setBranches] = useState([]);
  const [selectedBranchIds, setSelectedBranchIds] = useState([]);
  const [allBranchesSelected, setAllBranchesSelected] = useState(true);
  const [branchModalVisible, setBranchModalVisible] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(true);

  // DatePicker state'leri
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Şubeleri yükle
  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoadingBranches(true);
      const brandId = user?.brand?.id;
      const response = await api.get('/brand-locations', {
        params: {
          'populate[brand][fields][0]': 'id',
          'populate[brand][fields][1]': 'name',
          ...(brandId ? { 'filters[brand][id][$eq]': brandId } : {}),
        },
      });
      const branchList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setBranches(branchList);
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setLoadingBranches(false);
    }
  };

  // Düzenleme modunda mevcut kampanya verilerini doldur
  useEffect(() => {
    if (campaign) {
      setFormData({
        title: campaign.title || '',
        description: campaign.description || '',
        start_date: campaign.start_date ? campaign.start_date.split('T')[0] : '',
        end_date: campaign.end_date ? campaign.end_date.split('T')[0] : '',
        discount_code: campaign.discount_code || '',
      });

      // Mevcut görseli yükle
      if (campaign.image) {
        const existingImageUrl = campaign.image?.url 
          || campaign.image?.formats?.medium?.url 
          || campaign.image?.formats?.small?.url 
          || campaign.image?.formats?.thumbnail?.url;
        if (existingImageUrl) {
          setImagePreview(getImageUrl(existingImageUrl));
        }
        setImageId(campaign.image?.id || campaign.image);
      }

      // Mevcut şubeleri yükle
      if (campaign.brand_locations && Array.isArray(campaign.brand_locations)) {
        const existingIds = campaign.brand_locations.map(bl => bl.id || bl);
        setSelectedBranchIds(existingIds);
        setAllBranchesSelected(false);
      } else {
        // brand_locations yoksa tüm şubeler seçili kabul et
        setAllBranchesSelected(true);
      }
    }
  }, [campaign]);

  // "Tüm Şubeler" seçildiğinde tüm ID'leri güncelle
  useEffect(() => {
    if (allBranchesSelected && branches.length > 0) {
      setSelectedBranchIds(branches.map(b => b.id));
    }
  }, [allBranchesSelected, branches]);

  const toggleAllBranches = () => {
    if (!allBranchesSelected) {
      setAllBranchesSelected(true);
      setSelectedBranchIds(branches.map(b => b.id));
    }
  };

  const toggleBranch = (branchId) => {
    setAllBranchesSelected(false);
    setSelectedBranchIds(prev => {
      if (prev.includes(branchId)) {
        return prev.filter(id => id !== branchId);
      } else {
        const newIds = [...prev, branchId];
        // Eğer tüm şubeler seçildiyse otomatik "Tüm Şubeler" yap
        if (newIds.length === branches.length) {
          setAllBranchesSelected(true);
        }
        return newIds;
      }
    });
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('İzin Gerekli', 'Galeriye erişim izni vermelisiniz');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        uploadImage(result.assets[0]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Hata', 'Görsel seçilemedi: ' + error.message);
    }
  };

  const uploadImage = async (asset) => {
    setUploading(true);
    try {
      const uploadFormData = new FormData();
      
      const filename = asset.uri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      uploadFormData.append('files', {
        uri: asset.uri,
        name: filename,
        type: type,
      });

      const response = await api.post('/upload', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && response.data.length > 0) {
        const uploadedFile = response.data[0];
        setImageId(uploadedFile.id);
        setImagePreview(getImageUrl(uploadedFile.url || uploadedFile.formats?.thumbnail?.url));
      }
    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.error?.message || 'Görsel yüklenemedi';
      Alert.alert('Hata', message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
    setImageId(null);
    setImagePreview(null);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !formData.start_date || !formData.end_date) {
      Alert.alert('Hata', 'Başlık, açıklama ve tarihler zorunludur');
      return;
    }

    if (selectedBranchIds.length === 0 && branches.length > 0) {
      Alert.alert('Hata', 'En az bir şube seçmelisiniz');
      return;
    }

    setLoading(true);
    try {
      const campaignData = {
        data: {
          title: formData.title,
          description: formData.description,
          start_date: new Date(formData.start_date).toISOString(),
          end_date: new Date(formData.end_date).toISOString(),
          discount_code: formData.discount_code || '',
          is_active: true,
          brand: user?.brand?.id,
          brand_locations: selectedBranchIds,
        },
      };

      // Görsel varsa ekle
      if (imageId) {
        campaignData.data.image = imageId;
      }

      if (isEditMode) {
        const campaignId = campaign.documentId || campaign.id;
        await api.put(`/campaigns/${campaignId}`, campaignData);
        Alert.alert('Başarılı', 'Kampanya güncellendi', [
          { text: 'Tamam', onPress: () => navigation.goBack() }
        ]);
      } else {
        await api.post('/campaigns', campaignData);
        Alert.alert('Başarılı', 'Kampanya oluşturuldu', [
          { text: 'Tamam', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('Campaign save error:', error.response?.data || error);
      Alert.alert('Hata', isEditMode ? 'Kampanya güncellenemedi' : 'Kampanya oluşturulamadı');
    } finally {
      setLoading(false);
    }
  };

  const getSelectedBranchLabel = () => {
    if (allBranchesSelected || selectedBranchIds.length === branches.length) {
      return 'Tüm Şubeler';
    }
    if (selectedBranchIds.length === 0) {
      return 'Şube seçin';
    }
    if (selectedBranchIds.length === 1) {
      const branch = branches.find(b => b.id === selectedBranchIds[0]);
      return branch?.name || '1 şube seçili';
    }
    return `${selectedBranchIds.length} şube seçili`;
  };

  const renderBranchItem = ({ item }) => {
    const isSelected = selectedBranchIds.includes(item.id);
    return (
      <TouchableOpacity
        style={[styles.branchItem, isSelected && styles.branchItemSelected]}
        onPress={() => toggleBranch(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.branchItemLeft}>
          <View style={[styles.branchItemIcon, isSelected && styles.branchItemIconSelected]}>
            <MapPin size={16} color={isSelected ? '#fff' : '#9ca3af'} />
          </View>
          <View style={styles.branchItemInfo}>
            <Text style={[styles.branchItemName, isSelected && styles.branchItemNameSelected]}>
              {item.name}
            </Text>
            <Text style={styles.branchItemAddress}>
              {item.district}, {item.city}
            </Text>
          </View>
        </View>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && <Check size={14} color="#fff" />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft color="#1f2937" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditMode ? 'Kampanyayı Düzenle' : 'Yeni Kampanya'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Başlık */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Başlık *</Text>
          <TextInput
            style={styles.input}
            value={formData.title}
            onChangeText={(text) => setFormData({...formData, title: text})}
            placeholder="Kampanya başlığı"
            placeholderTextColor="#9ca3af"
          />
        </View>

        {/* Açıklama */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Açıklama *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => setFormData({...formData, description: text})}
            placeholder="Kampanya detayları"
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Görsel Upload */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Kampanya Görseli</Text>
          {imagePreview ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imagePreview }} style={styles.imagePreview} />
              <View style={styles.imageActions}>
                <TouchableOpacity style={styles.changeImageBtn} onPress={pickImage} disabled={uploading}>
                  <Upload size={16} color="#f97316" />
                  <Text style={styles.changeImageText}>Değiştir</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.removeImageBtn} onPress={removeImage} disabled={uploading}>
                  <X size={16} color="#ef4444" />
                  <Text style={styles.removeImageText}>Kaldır</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.imagePickerButton} 
              onPress={pickImage}
              disabled={uploading}
              activeOpacity={0.7}
            >
              {uploading ? (
                <View style={styles.uploadingContainer}>
                  <ActivityIndicator size="small" color="#f97316" />
                  <Text style={styles.uploadingText}>Yükleniyor...</Text>
                </View>
              ) : (
                <View style={styles.imagePickerContent}>
                  <View style={styles.imagePickerIcon}>
                    <ImageIcon size={28} color="#9ca3af" />
                  </View>
                  <Text style={styles.imagePickerTitle}>Görsel Ekle</Text>
                  <Text style={styles.imagePickerSubtitle}>Galeriden bir görsel seçin</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Tarihler */}
        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Başlangıç Tarihi *</Text>
            <TouchableOpacity 
              style={styles.datePickerBtn}
              onPress={() => setShowStartPicker(true)}
            >
              <Calendar size={18} color="#6b7280" />
              <Text style={[styles.datePickerText, !formData.start_date && styles.datePickerPlaceholder]}>
                {formData.start_date 
                  ? new Date(formData.start_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Tarih seçin'}
              </Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={formData.start_date ? new Date(formData.start_date) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                locale="tr-TR"
                onChange={(event, selectedDate) => {
                  setShowStartPicker(Platform.OS === 'ios');
                  if (selectedDate && event.type !== 'dismissed') {
                    const dateStr = selectedDate.toISOString().split('T')[0];
                    setFormData({...formData, start_date: dateStr});
                  }
                }}
              />
            )}
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Bitiş Tarihi *</Text>
            <TouchableOpacity 
              style={styles.datePickerBtn}
              onPress={() => setShowEndPicker(true)}
            >
              <Calendar size={18} color="#6b7280" />
              <Text style={[styles.datePickerText, !formData.end_date && styles.datePickerPlaceholder]}>
                {formData.end_date 
                  ? new Date(formData.end_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Tarih seçin'}
              </Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={formData.end_date ? new Date(formData.end_date) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                locale="tr-TR"
                minimumDate={formData.start_date ? new Date(formData.start_date) : undefined}
                onChange={(event, selectedDate) => {
                  setShowEndPicker(Platform.OS === 'ios');
                  if (selectedDate && event.type !== 'dismissed') {
                    const dateStr = selectedDate.toISOString().split('T')[0];
                    setFormData({...formData, end_date: dateStr});
                  }
                }}
              />
            )}
          </View>
        </View>

        {/* İndirim Kodu */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>İndirim Kodu</Text>
          <TextInput
            style={styles.input}
            value={formData.discount_code}
            onChangeText={(text) => setFormData({...formData, discount_code: text})}
            placeholder="İsteğe bağlı"
            placeholderTextColor="#9ca3af"
          />
        </View>

        {/* Geçerli Şubeler */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Geçerli Şubeler *</Text>
          
          {loadingBranches ? (
            <View style={styles.branchLoadingContainer}>
              <ActivityIndicator size="small" color="#f97316" />
              <Text style={styles.branchLoadingText}>Şubeler yükleniyor...</Text>
            </View>
          ) : branches.length === 0 ? (
            <View style={styles.noBranchContainer}>
              <Store size={24} color="#9ca3af" />
              <Text style={styles.noBranchText}>Henüz şube eklenmemiş</Text>
              <TouchableOpacity
                style={styles.addBranchLink}
                onPress={() => navigation.navigate('AddBranch')}
              >
                <Text style={styles.addBranchLinkText}>Şube Ekle</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Tüm Şubeler Toggle */}
              <TouchableOpacity
                style={[styles.allBranchesToggle, allBranchesSelected && styles.allBranchesToggleActive]}
                onPress={toggleAllBranches}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, allBranchesSelected && styles.checkboxSelected]}>
                  {allBranchesSelected && <Check size={14} color="#fff" />}
                </View>
                <Text style={[styles.allBranchesText, allBranchesSelected && styles.allBranchesTextActive]}>
                  Tüm Şubeler ({branches.length})
                </Text>
              </TouchableOpacity>

              {/* Dropdown Selector */}
              <TouchableOpacity
                style={styles.branchDropdown}
                onPress={() => setBranchModalVisible(true)}
                activeOpacity={0.7}
              >
                <View style={styles.branchDropdownLeft}>
                  <MapPin size={18} color="#6b7280" />
                  <Text style={[
                    styles.branchDropdownText,
                    selectedBranchIds.length === 0 && styles.branchDropdownPlaceholder
                  ]}>
                    {getSelectedBranchLabel()}
                  </Text>
                </View>
                <ChevronDown size={18} color="#6b7280" />
              </TouchableOpacity>

              {/* Seçili şube chip'leri */}
              {!allBranchesSelected && selectedBranchIds.length > 0 && (
                <View style={styles.selectedChips}>
                  {selectedBranchIds.map(id => {
                    const branch = branches.find(b => b.id === id);
                    if (!branch) return null;
                    return (
                      <View key={id} style={styles.chip}>
                        <MapPin size={12} color="#f97316" />
                        <Text style={styles.chipText} numberOfLines={1}>{branch.name}</Text>
                        <TouchableOpacity onPress={() => toggleBranch(id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <X size={14} color="#6b7280" />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.submitButton, (loading || uploading) && styles.submitButtonDisabled]} 
          onPress={handleSubmit}
          disabled={loading || uploading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {isEditMode ? 'Kampanyayı Güncelle' : 'Kampanya Oluştur'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Şube Seçim Modalı */}
      <Modal
        visible={branchModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setBranchModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Şube Seçin</Text>
              <TouchableOpacity onPress={() => setBranchModalVisible(false)} style={styles.modalCloseBtn}>
                <X size={22} color="#1f2937" />
              </TouchableOpacity>
            </View>

            {/* Tüm Şubeler seçeneği modal içinde */}
            <TouchableOpacity
              style={[styles.branchItem, allBranchesSelected && styles.branchItemSelected]}
              onPress={() => {
                toggleAllBranches();
              }}
              activeOpacity={0.7}
            >
              <View style={styles.branchItemLeft}>
                <View style={[styles.branchItemIcon, allBranchesSelected && styles.branchItemIconSelected]}>
                  <Store size={16} color={allBranchesSelected ? '#fff' : '#9ca3af'} />
                </View>
                <View style={styles.branchItemInfo}>
                  <Text style={[styles.branchItemName, allBranchesSelected && styles.branchItemNameSelected]}>
                    Tüm Şubeler
                  </Text>
                  <Text style={styles.branchItemAddress}>
                    {branches.length} şube
                  </Text>
                </View>
              </View>
              <View style={[styles.checkbox, allBranchesSelected && styles.checkboxSelected]}>
                {allBranchesSelected && <Check size={14} color="#fff" />}
              </View>
            </TouchableOpacity>

            <View style={styles.modalDivider} />

            <FlatList
              data={branches}
              keyExtractor={(item) => item.id?.toString()}
              renderItem={renderBranchItem}
              contentContainerStyle={styles.modalList}
              showsVerticalScrollIndicator={false}
            />

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalDoneBtn}
                onPress={() => setBranchModalVisible(false)}
              >
                <Text style={styles.modalDoneBtnText}>
                  Tamam ({selectedBranchIds.length} seçili)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  content: {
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
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#f9fafb',
    gap: 10,
  },
  datePickerText: {
    fontSize: 15,
    color: '#1f2937',
    fontWeight: '500',
  },
  datePickerPlaceholder: {
    color: '#9ca3af',
    fontWeight: '400',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },

  // Image Picker
  imagePickerButton: {
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  imagePickerContent: {
    alignItems: 'center',
  },
  imagePickerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  imagePickerTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  imagePickerSubtitle: {
    fontSize: 13,
    color: '#9ca3af',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadingText: {
    fontSize: 14,
    color: '#f97316',
    fontWeight: '500',
  },
  imagePreviewContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  changeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#eef2ff',
  },
  changeImageText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f97316',
  },
  removeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
  },
  removeImageText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ef4444',
  },

  // Branch Selection
  branchLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  branchLoadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  noBranchContainer: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  noBranchText: {
    fontSize: 14,
    color: '#6b7280',
  },
  addBranchLink: {
    marginTop: 4,
  },
  addBranchLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f97316',
  },
  allBranchesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 10,
    gap: 12,
  },
  allBranchesToggleActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#f97316',
  },
  allBranchesText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#374151',
  },
  allBranchesTextActive: {
    color: '#f97316',
    fontWeight: '600',
  },
  branchDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  branchDropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  branchDropdownText: {
    fontSize: 15,
    color: '#1f2937',
    flex: 1,
  },
  branchDropdownPlaceholder: {
    color: '#9ca3af',
  },
  selectedChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eef2ff',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    maxWidth: '48%',
  },
  chipText: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '500',
    flexShrink: 1,
  },

  // Checkbox
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxSelected: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginHorizontal: 16,
  },
  modalList: {
    padding: 8,
  },
  modalFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  modalDoneBtn: {
    backgroundColor: '#f97316',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalDoneBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  // Branch Item (modal)
  branchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    marginHorizontal: 8,
    marginVertical: 3,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  branchItemSelected: {
    backgroundColor: '#f5f3ff',
  },
  branchItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  branchItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  branchItemIconSelected: {
    backgroundColor: '#f97316',
  },
  branchItemInfo: {
    flex: 1,
  },
  branchItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  branchItemNameSelected: {
    color: '#f97316',
  },
  branchItemAddress: {
    fontSize: 12,
    color: '#9ca3af',
  },

  // Footer
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  submitButton: {
    backgroundColor: '#f97316',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
