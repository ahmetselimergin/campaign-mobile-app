import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ArrowLeft, Shield, Lock, Eye, EyeOff, Fingerprint, Bell, X, Check, AlertTriangle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuth } from '../../context/AuthContext';

const PRIVACY_SETTINGS_KEY = 'privacy_settings';
const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';

export default function SecurityPrivacyScreen({ navigation }) {
  const { user, changePassword, deleteAccount, logout } = useAuth();
  const [settings, setSettings] = useState({
    profileVisibility: true,
    showSavedCampaigns: false,
    allowNotifications: true,
  });

  // Password change state
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Biometric state
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Delete account state
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    loadSettings();
    checkBiometricAvailability();
    loadBiometricSetting();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(PRIVACY_SETTINGS_KEY);
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem(PRIVACY_SETTINGS_KEY, JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Hata', 'Ayarlar kaydedilirken bir hata oluştu');
    }
  };

  const toggleSetting = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    saveSettings(newSettings);
  };

  // ===== BIOMETRIC AUTH =====
  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(compatible && enrolled);

      if (compatible && enrolled) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('Face ID');
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('Parmak İzi');
        } else {
          setBiometricType('Biyometrik');
        }
      }
    } catch (error) {
      console.error('Biometric check error:', error);
    }
  };

  const loadBiometricSetting = async () => {
    try {
      const saved = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      if (saved !== null) {
        setBiometricEnabled(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading biometric setting:', error);
    }
  };

  const toggleBiometric = async () => {
    if (!biometricAvailable) {
      Alert.alert(
        'Biyometrik Kullanılamıyor',
        'Cihazınızda biyometrik kimlik doğrulama desteklenmiyor veya ayarlanmamış. Lütfen cihaz ayarlarından parmak izi veya yüz tanıma ekleyin.',
        [{ text: 'Tamam' }]
      );
      return;
    }

    if (!biometricEnabled) {
      // Enabling - verify identity first
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Biyometrik girişi etkinleştirmek için doğrulayın',
        cancelLabel: 'İptal',
        disableDeviceFallback: false,
      });

      if (result.success) {
        setBiometricEnabled(true);
        await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, JSON.stringify(true));
        Alert.alert('Başarılı', 'Biyometrik giriş etkinleştirildi.');
      }
    } else {
      // Disabling
      setBiometricEnabled(false);
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, JSON.stringify(false));
      Alert.alert('Bilgi', 'Biyometrik giriş devre dışı bırakıldı.');
    }
  };

  // ===== CHANGE PASSWORD =====
  const handleChangePassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordModalVisible(true);
  };

  const submitChangePassword = async () => {
    if (!currentPassword) {
      Alert.alert('Hata', 'Mevcut şifrenizi girin');
      return;
    }
    if (!newPassword) {
      Alert.alert('Hata', 'Yeni şifrenizi girin');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Hata', 'Yeni şifre en az 6 karakter olmalıdır');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Hata', 'Yeni şifreler eşleşmiyor');
      return;
    }
    if (currentPassword === newPassword) {
      Alert.alert('Hata', 'Yeni şifre mevcut şifre ile aynı olamaz');
      return;
    }

    setPasswordLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setPasswordLoading(false);

    if (result.success) {
      setPasswordModalVisible(false);
      Alert.alert('Başarılı', 'Şifreniz başarıyla değiştirildi.');
    } else {
      Alert.alert('Hata', result.error);
    }
  };

  // ===== DELETE ACCOUNT =====
  const handleDeleteAccount = () => {
    setDeleteConfirmText('');
    setDeleteModalVisible(true);
  };

  const submitDeleteAccount = async () => {
    if (deleteConfirmText !== 'HESABIMI SIL') {
      Alert.alert('Hata', 'Lütfen "HESABIMI SIL" yazarak onaylayın');
      return;
    }

    Alert.alert(
      'Son Onay',
      'Bu işlem geri alınamaz. Hesabınız ve tüm verileriniz kalıcı olarak silinecektir. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Evet, Sil',
          style: 'destructive',
          onPress: async () => {
            setDeleteLoading(true);
            const result = await deleteAccount();
            setDeleteLoading(false);

            if (result.success) {
              setDeleteModalVisible(false);
              Alert.alert('Hesap Silindi', 'Hesabınız başarıyla silindi.', [
                {
                  text: 'Tamam',
                  onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Login' }] }),
                },
              ]);
            } else {
              Alert.alert('Hata', result.error);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Güvenlik ve Gizlilik</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gizlilik Ayarları</Text>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.iconContainer, { backgroundColor: '#dbeafe' }]}>
                <Eye size={24} color="#3b82f6" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Profil Görünürlüğü</Text>
                <Text style={styles.settingDescription}>
                  Profilimi diğer kullanıcılara göster
                </Text>
              </View>
            </View>
            <Switch
              value={settings.profileVisibility}
              onValueChange={() => toggleSetting('profileVisibility')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.iconContainer, { backgroundColor: '#fce7f3' }]}>
                <EyeOff size={24} color="#ec4899" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Kayıtlı Kampanyalar</Text>
                <Text style={styles.settingDescription}>
                  Kaydettiğim kampanyaları diğerlerine göster
                </Text>
              </View>
            </View>
            <Switch
              value={settings.showSavedCampaigns}
              onValueChange={() => toggleSetting('showSavedCampaigns')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.iconContainer, { backgroundColor: '#e9d5ff' }]}>
                <Bell size={24} color="#a855f7" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Bildirim İzinleri</Text>
                <Text style={styles.settingDescription}>
                  Kampanya bildirimleri almaya izin ver
                </Text>
              </View>
            </View>
            <Switch
              value={settings.allowNotifications}
              onValueChange={() => toggleSetting('allowNotifications')}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Güvenlik</Text>

          <TouchableOpacity style={styles.actionCard} onPress={handleChangePassword}>
            <View style={[styles.iconContainer, { backgroundColor: '#d1fae5' }]}>
              <Lock size={24} color="#10b981" />
            </View>
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Şifre Değiştir</Text>
              <Text style={styles.actionDescription}>
                Hesap şifrenizi güncelleyin
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.iconContainer, { backgroundColor: '#fef3c7' }]}>
                <Fingerprint size={24} color="#f59e0b" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Biyometrik Giriş</Text>
                <Text style={styles.settingDescription}>
                  {biometricAvailable
                    ? `${biometricType || 'Biyometrik'} ile giriş yap`
                    : 'Cihazınızda biyometrik doğrulama bulunamadı'}
                </Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={toggleBiometric}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.settingCard}>
            <View style={styles.settingContent}>
              <View style={[styles.iconContainer, { backgroundColor: '#e0e7ff' }]}>
                <Shield size={24} color="#6366f1" />
              </View>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>İki Faktörlü Doğrulama</Text>
                <Text style={styles.settingDescription}>
                  Hesap güvenliğini artır (SMS/Email)
                </Text>
              </View>
            </View>
            <Switch
              value={false}
              onValueChange={() => {
                Alert.alert(
                  'İki Faktörlü Doğrulama',
                  'Bu özellik sunucu tarafında yapılandırma gerektirmektedir. Yakında aktif edilecektir.',
                  [{ text: 'Tamam' }]
                );
              }}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.dangerTitle}>Tehlikeli Bölge</Text>
          
          <TouchableOpacity style={styles.dangerCard} onPress={handleDeleteAccount}>
            <Text style={styles.dangerText}>Hesabı Sil</Text>
            <Text style={styles.dangerDescription}>
              Hesabınızı ve tüm verilerinizi kalıcı olarak silin
            </Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Güvenlik ve gizlilik ayarlarınız yerel cihazınızda saklanır.
            Verileriniz SSL ile şifrelenir ve güvenli bir şekilde saklanır.
          </Text>
        </View>
      </ScrollView>

      {/* ===== PASSWORD CHANGE MODAL ===== */}
      <Modal
        visible={passwordModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Şifre Değiştir</Text>
              <TouchableOpacity
                onPress={() => setPasswordModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Current Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mevcut Şifre</Text>
                <View style={styles.passwordInputContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Mevcut şifrenizi girin"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={!showCurrentPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                    style={styles.eyeButton}
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={20} color="#6b7280" />
                    ) : (
                      <Eye size={20} color="#6b7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Yeni Şifre</Text>
                <View style={styles.passwordInputContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Yeni şifrenizi girin (min. 6 karakter)"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword(!showNewPassword)}
                    style={styles.eyeButton}
                  >
                    {showNewPassword ? (
                      <EyeOff size={20} color="#6b7280" />
                    ) : (
                      <Eye size={20} color="#6b7280" />
                    )}
                  </TouchableOpacity>
                </View>
                {newPassword.length > 0 && newPassword.length < 6 && (
                  <Text style={styles.validationText}>En az 6 karakter olmalıdır</Text>
                )}
              </View>

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Yeni Şifre (Tekrar)</Text>
                <View style={styles.passwordInputContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Yeni şifrenizi tekrar girin"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeButton}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} color="#6b7280" />
                    ) : (
                      <Eye size={20} color="#6b7280" />
                    )}
                  </TouchableOpacity>
                </View>
                {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                  <Text style={styles.validationText}>Şifreler eşleşmiyor</Text>
                )}
                {confirmPassword.length > 0 && newPassword === confirmPassword && confirmPassword.length >= 6 && (
                  <View style={styles.matchRow}>
                    <Check size={14} color="#10b981" />
                    <Text style={styles.matchText}>Şifreler eşleşiyor</Text>
                  </View>
                )}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (!currentPassword || !newPassword || newPassword !== confirmPassword || newPassword.length < 6) &&
                    styles.submitBtnDisabled,
                ]}
                onPress={submitChangePassword}
                disabled={
                  passwordLoading ||
                  !currentPassword ||
                  !newPassword ||
                  newPassword !== confirmPassword ||
                  newPassword.length < 6
                }
              >
                {passwordLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>Şifreyi Değiştir</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ===== DELETE ACCOUNT MODAL ===== */}
      <Modal
        visible={deleteModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: '#ef4444' }]}>Hesabı Sil</Text>
              <TouchableOpacity
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Warning */}
            <View style={styles.warningBox}>
              <AlertTriangle size={24} color="#ef4444" />
              <Text style={styles.warningText}>
                Bu işlem geri alınamaz! Hesabınız, kayıtlı kampanyalarınız ve tüm verileriniz kalıcı olarak silinecektir.
              </Text>
            </View>

            {/* Confirmation */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Onaylamak için aşağıya{' '}
                <Text style={{ fontWeight: '700', color: '#ef4444' }}>HESABIMI SIL</Text>
                {' '}yazın
              </Text>
              <TextInput
                style={[styles.textInput, { borderColor: deleteConfirmText === 'HESABIMI SIL' ? '#ef4444' : '#e5e7eb' }]}
                value={deleteConfirmText}
                onChangeText={setDeleteConfirmText}
                placeholder="HESABIMI SIL"
                placeholderTextColor="#d1d5db"
                autoCapitalize="characters"
              />
            </View>

            {/* Delete Button */}
            <TouchableOpacity
              style={[
                styles.deleteBtn,
                deleteConfirmText !== 'HESABIMI SIL' && styles.deleteBtnDisabled,
              ]}
              onPress={submitDeleteAccount}
              disabled={deleteLoading || deleteConfirmText !== 'HESABIMI SIL'}
            >
              {deleteLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.deleteBtnText}>Hesabımı Kalıcı Olarak Sil</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setDeleteModalVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Vazgeç</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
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
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ef4444',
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
  settingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainer: {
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
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 13,
    color: '#6b7280',
  },
  dangerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#fee2e2',
  },
  dangerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ef4444',
    marginBottom: 4,
  },
  dangerDescription: {
    fontSize: 13,
    color: '#6b7280',
  },
  infoCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    marginBottom: 40,
  },
  infoText: {
    fontSize: 13,
    color: '#3b82f6',
    lineHeight: 20,
    textAlign: 'center',
  },

  // ===== MODAL STYLES =====
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ===== INPUT STYLES =====
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1f2937',
  },
  eyeButton: {
    padding: 12,
  },
  textInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1f2937',
  },
  validationText: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 6,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  matchText: {
    fontSize: 12,
    color: '#10b981',
  },

  // ===== BUTTONS =====
  submitBtn: {
    backgroundColor: '#f97316',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  submitBtnDisabled: {
    backgroundColor: '#c7d2fe',
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },

  // ===== DELETE STYLES =====
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#991b1b',
    lineHeight: 20,
  },
  deleteBtn: {
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  deleteBtnDisabled: {
    backgroundColor: '#fca5a5',
  },
  deleteBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  cancelBtn: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
});
