
import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  Share,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from 'react-native';
import { Calendar, FileText, MapPin, X, Share2, Edit2, Save, Plus, Image as ImageIcon, Trash2 } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import RenderHtml from 'react-native-render-html';
import DateTimePicker from '@react-native-community/datetimepicker';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CampaignDetailModal({ visible, campaign, onClose, isEditable, onUpdate, isCreateMode = false }) {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Date Picker State
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [activeDateField, setActiveDateField] = useState(null); // 'start_date' or 'end_date'
  const [dateValue, setDateValue] = useState(new Date());

  const richText = useRef();
  const { width } = useWindowDimensions();

  useEffect(() => {
    if (visible) {
      if (isCreateMode) {
        setIsEditing(true);
        setFormData({
            title: '',
            description: '',
            image_url: '',
            start_date: '',
            end_date: '',
            discount_code: ''
        });
      } else if (campaign) {
        // Get image URL from Strapi format
        const imageUrl = campaign.image?.url || campaign.image?.formats?.large?.url || campaign.image?.formats?.medium?.url || campaign.image?.formats?.small?.url || campaign.image_url;
        
        setFormData({
          title: campaign.title,
          description: campaign.description,
          image_url: imageUrl,
          image: campaign.image?.id || campaign.image,
          start_date: campaign.start_date ? new Date(campaign.start_date).toISOString().split('T')[0] : '',
          end_date: campaign.end_date ? new Date(campaign.end_date).toISOString().split('T')[0] : '',
          category: campaign.category,
          discount_code: campaign.discount_code || ''
        });
        setIsEditing(false);
      }
    }
  }, [campaign, isCreateMode, visible]);

  const handleShare = async () => {
    try {
      // Increment share count
      if (campaign?.id) {
        try {
          await api.post(`/campaigns/${campaign.id}/share`);
        } catch (shareError) {
          console.error('Share count error:', shareError);
        }
      }
      
      const plainDescription = campaign?.description?.replace(/<[^>]+>/g, '') || '';
      await Share.share({
        message: `Bu kampanyaya göz at: ${campaign?.title || ''} - ${plainDescription}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const pickImage = async () => {
    try {
      // Request permission first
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

      if (!result.canceled) {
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
      const formDataUpload = new FormData();
      
      const filename = asset.uri.split('/').pop() || 'upload.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formDataUpload.append('files', {
        uri: asset.uri,
        name: filename,
        type: type,
      });
  
      // Strapi upload endpoint
      const response = await api.post('/upload', formDataUpload, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
      });
  
      // Strapi returns array of uploaded files
      if (response.data && response.data.length > 0) {
        const uploadedFile = response.data[0];
        // Store file ID for Strapi
        setFormData(prev => ({ 
          ...prev, 
          image: uploadedFile.id,
          image_url: getImageUrl(uploadedFile.url || uploadedFile.formats?.thumbnail?.url)
        }));
      }
    } catch (error) {
      console.error('Upload error:', error);
      const message = error.response?.data?.error?.message || error.response?.data?.error || 'Görsel yüklenemedi';
      Alert.alert('Hata', message);
    } finally {
      setUploading(false);
    }
  };

  const openDatePicker = (field) => {
    const currentDateStr = formData[field];
    const currentDate = currentDateStr ? new Date(currentDateStr) : new Date();
    setDateValue(currentDate);
    setActiveDateField(field);
    setShowDatePicker(true);
  };

  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
        setShowDatePicker(false);
    }
    
    if (selectedDate && activeDateField) {
        const formattedDate = selectedDate.toISOString().split('T')[0];
        setFormData(prev => ({ ...prev, [activeDateField]: formattedDate }));
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description || !formData.start_date || !formData.end_date) {
      Alert.alert('Hata', 'Başlık, açıklama ve tarihler zorunludur');
      return;
    }

    // Check if user has a brand
    if (!user?.brand?.id) {
      Alert.alert('Hata', 'Kampanya oluşturmak için bir markaya sahip olmalısınız');
      return;
    }

    setLoading(true);
    try {
      // Prepare data in Strapi format
      const campaignData = {
        data: {
          title: formData.title,
          description: formData.description,
          start_date: new Date(formData.start_date).toISOString(),
          end_date: new Date(formData.end_date).toISOString(),
          category: formData.category || '',
          discount_code: formData.discount_code || '',
          is_active: true,
          brand: user.brand.id, // Add brand relation
        },
      };

      // Add image if uploaded
      if (formData.image) {
        campaignData.data.image = formData.image;
      }
      
      console.log('=== CAMPAIGN SAVE DEBUG ===');
      console.log('User brand ID:', user.brand.id);
      console.log('Campaign data being sent:', JSON.stringify(campaignData, null, 2));
      
      if (isCreateMode) {
        const response = await api.post('/campaigns', campaignData);
        console.log('Create response:', response.data);
        Alert.alert('Başarılı', 'Kampanya oluşturuldu');
      } else {
        const response = await api.put(`/campaigns/${campaign.documentId}`, campaignData);
        console.log('Update response:', response.data);
        Alert.alert('Başarılı', 'Kampanya güncellendi');
      }
      
      setIsEditing(false);
      if (onUpdate) onUpdate();
      onClose();
    } catch (error) {
      console.error('Campaign save error:', error);
      console.error('Error response:', error.response?.data);
      const message = error.response?.data?.error?.message || error.response?.data?.error || (isCreateMode ? 'Kampanya oluşturulamadı' : 'Kampanya güncellenemedi');
      Alert.alert('Hata', message);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;
  if (!isCreateMode && !campaign) return null;

  const startDate = !isCreateMode && campaign ? new Date(campaign.start_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const endDate = !isCreateMode && campaign ? new Date(campaign.end_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  const renderViewMode = () => (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.heroContainer}>
        {(() => {
          // Get image URL from Strapi format
          const imageUrl = campaign.image?.url || campaign.image?.formats?.large?.url || campaign.image?.formats?.medium?.url || campaign.image?.formats?.small?.url || campaign.image_url;
          return imageUrl ? (
            <Image 
              source={{ uri: getImageUrl(imageUrl) }} 
              style={styles.heroImage}
            />
          ) : (
            <View style={[styles.heroImage, { backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center' }]}>
              <Text style={{ color: '#9ca3af' }}>Görsel Yok</Text>
            </View>
          );
        })()}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.heroGradient}
        />
        
        {campaign.discount_rate && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>%{campaign.discount_rate} İndirim</Text>
          </View>
        )}

        <View style={styles.heroOverlayContent}>
          {campaign.brand?.categories && campaign.brand.categories.length > 0 && (
            <View style={styles.categoryTags}>
              {campaign.brand.categories.slice(0, 3).map((cat) => (
                <View key={cat.id} style={[styles.categoryTag, { backgroundColor: cat.background_color || '#f97316' }]}>
                  <Text style={styles.categoryTagText}>{cat.name.toUpperCase()}</Text>
                </View>
              ))}
            </View>
          )}
          <Text style={styles.heroTitle} numberOfLines={2}>{campaign.title}</Text>
        </View>
      </View>

      {/* Content Container */}
      <View style={styles.detailsWrapper}>
        
        {/* Campaign Period */}
        <View style={styles.section}>
          <View style={styles.iconBox}>
            <Calendar color="#f97316" size={22} />
          </View>
          <View style={styles.sectionTextContent}>
            <Text style={styles.sectionLabel}>KAMPANYA DÖNEMİ</Text>
            <Text style={styles.sectionValue}>{startDate} - {endDate}</Text>
          </View>
        </View>

        {/* Campaign Conditions */}
        <View style={styles.section}>
          <View style={styles.iconBox}>
            <FileText color="#f97316" size={22} />
          </View>
          <View style={styles.sectionTextContent}>
             {/* Only showing description as HTML now, deleted terms condition item */}
            <Text style={styles.sectionLabel}>KAMPANYA DETAYLARI</Text>
            <View style={styles.conditionsList}>
               <RenderHtml
                 contentWidth={width - 48}
                 source={{ html: campaign.description || '<p></p>' }}
                 tagsStyles={{
                    body: { fontSize: 16, color: '#4b5563', lineHeight: 24 },
                    p: { marginBottom: 8 }
                 }}
               />
            </View>
          </View>
        </View>

        {/* Valid Branches */}
        <View style={styles.section}>
          <View style={styles.iconBox}>
            <MapPin color="#f97316" size={22} />
          </View>
          <View style={styles.sectionTextContent}>
            <Text style={styles.sectionLabel}>GEÇERLİ ŞUBELER</Text>
            <Text style={styles.sectionValue}>
              {campaign.brand_name || 'Tüm'} Türkiye Şubeleri
            </Text>
          </View>
        </View>

      </View>
    </ScrollView>
  );

  const renderEditMode = () => (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.editContent}>
        
        {/* Image Picker */}
        <View style={styles.formGroup}>
            <Text style={styles.label}>Görsel</Text>
            {formData.image_url ? (
                <View style={styles.imagePreviewContainer}>
                    <Image source={{ uri: getImageUrl(formData.image_url) }} style={styles.imagePreview} />
                    <TouchableOpacity 
                        style={styles.removeImageBtn}
                        onPress={() => setFormData({...formData, image_url: ''})}
                    >
                        <Trash2 color="#fff" size={16} />
                    </TouchableOpacity>
                </View>
            ) : (
                <TouchableOpacity style={styles.uploadButton} onPress={pickImage} disabled={uploading}>
                    {uploading ? (
                        <ActivityIndicator color="#6b7280" />
                    ) : (
                        <>
                            <ImageIcon color="#6b7280" size={24} />
                            <Text style={styles.uploadText}>Görsel Yükle</Text>
                        </>
                    )}
                </TouchableOpacity>
            )}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Başlık *</Text>
          <TextInput
            style={styles.input}
            value={formData.title}
            onChangeText={(text) => setFormData({...formData, title: text})}
            placeholder="Kampanya başlığı"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Açıklama *</Text>
          <View style={styles.editorContainer}>
            <RichToolbar
                editor={richText}
                actions={[ 
                    actions.setBold, 
                    actions.setItalic, 
                    actions.setUnderline, 
                    actions.insertBulletsList, 
                    actions.insertOrderedList,
                    actions.heading1,
                ]}
                iconTint="#6b7280"
                selectedIconTint="#f97316"
                style={styles.richToolbar}
            />
            <RichEditor
                ref={richText}
                initialContentHTML={formData.description}
                onChange={(text) => setFormData({...formData, description: text})}
                placeholder="Kampanya detaylarını buraya yazın..."
                initialHeight={150}
                editorStyle={{
                    backgroundColor: '#f9fafb',
                    color: '#1f2937',
                    placeholderColor: '#9ca3af',
                    contentCSSText: 'font-size: 16px; min-height: 150px;',
                }}
                style={styles.richEditor}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.label}>Başlangıç Tarihi *</Text>
            <TouchableOpacity 
                style={styles.dateButton} 
                onPress={() => openDatePicker('start_date')}
            >
                <Text style={formData.start_date ? styles.dateText : styles.placeholderText}>
                    {formData.start_date || 'YYYY-MM-DD'}
                </Text>
                <Calendar color="#6b7280" size={20} />
            </TouchableOpacity>
          </View>
          <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.label}>Bitiş Tarihi *</Text>
            <TouchableOpacity 
                style={styles.dateButton} 
                onPress={() => openDatePicker('end_date')}
            >
                <Text style={formData.end_date ? styles.dateText : styles.placeholderText}>
                    {formData.end_date || 'YYYY-MM-DD'}
                </Text>
                <Calendar color="#6b7280" size={20} />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.formGroup}>
            <Text style={styles.label}>İndirim Kodu</Text>
            <TextInput
                style={styles.input}
                value={formData.discount_code}
                onChangeText={(text) => setFormData({...formData, discount_code: text})}
                placeholder="Örn: KAMP20"
            />
        </View>

        <View style={{ height: 100 }} /> 
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={loading || uploading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={styles.btnContent}>
                {isCreateMode ? <Plus color="#fff" size={20} /> : <Save color="#fff" size={20} />}
                <Text style={styles.saveButtonText}>
                     {isCreateMode ? 'Kampanya Oluştur' : 'Değişiklikleri Kaydet'}
                </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
            value={dateValue}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date(2030, 0, 1)}
            minimumDate={new Date()}
        />
      )}
    </KeyboardAvoidingView>
  );

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
            
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X color="#1f2937" size={24} />
            </TouchableOpacity>
            
            <Text style={styles.headerTitle}>
                {isCreateMode ? 'Yeni Kampanya' : (isEditing ? 'Kampanyayı Düzenle' : 'Kampanya Detayı')}
            </Text>

            <View style={styles.headerRight}>
                {!isEditing && !isCreateMode && (
                    <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
                        <Share2 color="#1f2937" size={22} />
                    </TouchableOpacity>
                )}
                
                {isEditable && !isEditing && !isCreateMode && (
                    <TouchableOpacity onPress={() => setIsEditing(true)} style={[styles.iconBtn, styles.editBtn]}>
                        <Edit2 color="#fff" size={18} />
                    </TouchableOpacity>
                )}

                {(isEditing || isCreateMode) && (
                    <TouchableOpacity onPress={isCreateMode ? onClose : () => setIsEditing(false)} style={styles.cancelLink}>
                        <Text style={styles.cancelText}>İptal</Text>
                    </TouchableOpacity>
                )}
            </View>
          </View>

          {(isEditing || isCreateMode) ? renderEditMode() : renderViewMode()}

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    height: '92%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#fff',
    zIndex: 10,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 60,
    justifyContent: 'flex-end',
  },
  iconBtn: {
    padding: 8,
  },
  editBtn: {
    backgroundColor: '#f97316',
    borderRadius: 8,
    padding: 6,
  },
  cancelLink: {
    padding: 8,
  },
  cancelText: {
    color: '#ef4444',
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    height: 300,
    width: '100%',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  discountBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#f97316',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  discountText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  heroOverlayContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  categoryTags: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  categoryTag: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  categoryTagText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  categoryLabel: {
    color: '#f97316',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 34,
  },
  detailsWrapper: {
    padding: 24,
  },
  section: {
    flexDirection: 'row',
    marginBottom: 32,
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#fff7ed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#ffedd5',
  },
  sectionTextContent: {
    flex: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9ca3af',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  sectionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    lineHeight: 24,
  },
  conditionsList: {
    marginTop: 4,
  },
  conditionItem: {
    fontSize: 16,
    color: '#4b5563',
    lineHeight: 24,
    marginBottom: 8,
  },
  // Edit Mode Styles
  editContent: {
    padding: 20,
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
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  saveButton: {
    backgroundColor: '#f97316',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // File Upload Styles
  uploadButton: {
    height: 200,
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  uploadText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '500',
  },
  imagePreviewContainer: {
    height: 200,
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Rich Editor Styles
  editorContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
  },
  richToolbar: {
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  richEditor: {
    minHeight: 150,
  },
  // Date Picker Styles
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9fafb',
  },
  dateText: {
    fontSize: 16,
    color: '#1f2937',
  },
  placeholderText: {
    fontSize: 16,
    color: '#9ca3af',
  }
});
