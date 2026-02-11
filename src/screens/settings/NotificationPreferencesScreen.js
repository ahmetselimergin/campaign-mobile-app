import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { ArrowLeft, Bell, Tag, Bookmark, TrendingUp } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_PREFS_KEY = 'notification_preferences';

export default function NotificationPreferencesScreen({ navigation }) {
  const [preferences, setPreferences] = useState({
    newCampaigns: true,
    savedCampaigns: true,
    categoryUpdates: true,
    promotions: false,
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const saved = await AsyncStorage.getItem(NOTIFICATION_PREFS_KEY);
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async (newPrefs) => {
    try {
      await AsyncStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(newPrefs));
      setPreferences(newPrefs);
    } catch (error) {
      console.error('Error saving preferences:', error);
      Alert.alert('Hata', 'Ayarlar kaydedilirken bir hata oluştu');
    }
  };

  const togglePreference = (key) => {
    const newPrefs = { ...preferences, [key]: !preferences[key] };
    savePreferences(newPrefs);
  };

  const notificationTypes = [
    {
      key: 'newCampaigns',
      icon: <Tag size={24} color="#3b82f6" />,
      backgroundColor: '#dbeafe',
      title: 'Yeni Kampanyalar',
      description: 'Yeni kampanyalar eklendiğinde bildirim al',
    },
    {
      key: 'savedCampaigns',
      icon: <Bookmark size={24} color="#ec4899" />,
      backgroundColor: '#fce7f3',
      title: 'Kayıtlı Kampanyalar',
      description: 'Kaydettiğiniz kampanyalarda güncellemeler olduğunda bildirim al',
    },
    {
      key: 'categoryUpdates',
      icon: <Bell size={24} color="#8b5cf6" />,
      backgroundColor: '#ede9fe',
      title: 'Kategori Güncellemeleri',
      description: 'Takip ettiğiniz kategorilerde yeni kampanyalar olduğunda bildirim al',
    },
    {
      key: 'promotions',
      icon: <TrendingUp size={24} color="#f59e0b" />,
      backgroundColor: '#fef3c7',
      title: 'Promosyonlar',
      description: 'Özel indirim ve promosyonlar hakkında bildirim al',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bildirim Tercihleri</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Bell size={24} color="#f97316" />
          <Text style={styles.infoText}>
            Hangi bildirimleri almak istediğinizi seçin. Bildirimleri istediğiniz zaman
            kapatabilirsiniz.
          </Text>
        </View>

        {notificationTypes.map((type) => (
          <View key={type.key} style={styles.preferenceCard}>
            <View style={[styles.iconContainer, { backgroundColor: type.backgroundColor }]}>
              {type.icon}
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.preferenceTitle}>{type.title}</Text>
              <Text style={styles.preferenceDescription}>{type.description}</Text>
            </View>
            <Switch
              value={preferences[type.key]}
              onValueChange={() => togglePreference(type.key)}
              trackColor={{ false: '#d1d5db', true: '#f97316' }}
              thumbColor="#ffffff"
            />
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Bildirimleri tamamen kapatmak için cihazınızın ayarlarından uygulama bildirimlerini
            kapatabilirsiniz.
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#eef2ff',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#f97316',
    lineHeight: 20,
  },
  preferenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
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
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  preferenceDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  footer: {
    marginTop: 24,
    marginBottom: 40,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  footerText: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    textAlign: 'center',
  },
});

