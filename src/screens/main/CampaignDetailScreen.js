import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  Animated
} from 'react-native';
import { Calendar, FileText, MapPin, ArrowLeft, Share2, Heart, Store, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api, { getImageUrl } from '../../services/api';
import { toggleFavorite, getSavedCampaigns, checkIfSaved } from '../../services/favoriteService';
import { shareCampaign } from '../../services/shareService';
import { useAuth } from '../../context/AuthContext';
import { CampaignDetailSkeleton } from '../../components/SkeletonLoader';

// Helper function to strip HTML tags
const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
};

export default function CampaignDetailScreen({ route, navigation }) {
  const { campaignId } = route.params;
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [animating, setAnimating] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchCampaignDetails();
    checkSavedStatus();
  }, [campaignId, user]);

  const checkSavedStatus = async () => {
    if (user) {
      const result = await getSavedCampaigns();
      if (result.success) {
        setIsSaved(checkIfSaved(campaignId, result.campaigns));
      }
    }
  };

  const fetchCampaignDetails = async () => {
    try {
      // Strapi API: Get campaign with all relations populated, including brand categories
      const response = await api.get(`/campaigns/${campaignId}`, {
        params: {
          'populate[brand][populate][0]': 'categories',
          'populate[brand][populate][1]': 'logo',
          'populate[image][fields][0]': 'url',
          'populate[image][fields][1]': 'formats',
          'populate[brand_locations][fields][0]': 'id',
          'populate[brand_locations][fields][1]': 'name',
          'populate[brand_locations][fields][2]': 'city',
          'populate[brand_locations][fields][3]': 'district',
        },
      });
      
      // Increment view count
      try {
        await api.post(`/campaigns/${campaignId}/view`);
      } catch (viewError) {
        console.error('View count error:', viewError);
      }
      
      // Strapi returns normalized data
      const campaignData = response.data?.data || response.data;
      console.log('Campaign with categories:', JSON.stringify(campaignData, null, 2));
      setCampaign(campaignData);
    } catch (error) {
      console.error('Campaign detail error:', error.response?.data);
      Alert.alert('Hata', 'Kampanya detayları yüklenemedi');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!campaign) return;
    await shareCampaign(campaign);
  };

  const handleFavorite = async () => {
    if (animating) return;
    
    if (!user) {
      Alert.alert(
        'Giriş Yapın',
        'Kampanyaları kaydetmek için giriş yapmanız gerekmektedir.',
        [
          { text: 'İptal', style: 'cancel' },
          { 
            text: 'Giriş Yap', 
            onPress: () => navigation.navigate('Login')
          },
        ]
      );
      return;
    }
    
    setAnimating(true);
    const newSavedState = !isSaved;
    setIsSaved(newSavedState);

    // Animate
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => setAnimating(false));

    // API call
    const result = await toggleFavorite(campaignId);
    
    if (!result.success) {
      // Revert on error
      setIsSaved(!newSavedState);
    }
  };

  if (loading) {
    return <CampaignDetailSkeleton />;
  }

  if (!campaign) return null;

  const startDate = new Date(campaign.start_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const endDate = new Date(campaign.end_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft color="#1f2937" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kampanya Rehberi</Text>
          <View style={styles.headerRightButtons}>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={handleFavorite}
            >
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Heart 
                  size={24} 
                  color={isSaved ? '#f97316' : '#374151'} 
                  fill={isSaved ? '#f97316' : 'transparent'}
                  strokeWidth={isSaved ? 0 : 2}
                />
              </Animated.View>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={handleShare}
            >
              <Share2 color="#374151" size={24} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroContainer}>
          {(() => {
            // Get image URL from Strapi format (image field or image_url)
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
              <Text style={styles.discountText}>%{campaign.discount_rate}</Text>
            </View>
          )}

          <View style={styles.heroOverlayContent}>
            {campaign.brand?.categories && campaign.brand.categories.length > 0 && (
              <View style={styles.categoryTags}>
                {campaign.brand.categories.slice(0, 3).map((cat) => (
                  <View key={cat.id} style={[styles.categoryTag, { backgroundColor: cat.backgroundColor || '#f97316' }]}>
                    <Text style={styles.categoryTagText}>{cat.name.toUpperCase()}</Text>
                  </View>
                ))}
              </View>
            )}
            <Text style={styles.heroTitle} numberOfLines={2}>{campaign.title}</Text>
          </View>
        </View>

        {/* Brand Card */}
        {campaign.brand && (
          <TouchableOpacity 
            style={styles.brandCard}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('BrandDetail', { 
              brandId: campaign.brand.documentId || campaign.brand.id,
              brandData: campaign.brand,
            })}
          >
            <View style={styles.brandCardLeft}>
              {(() => {
                const logoUrl = campaign.brand?.logo?.url || campaign.brand?.logo?.formats?.thumbnail?.url;
                return logoUrl ? (
                  <Image source={{ uri: getImageUrl(logoUrl) }} style={styles.brandCardLogo} />
                ) : (
                  <View style={styles.brandCardLogoPlaceholder}>
                    <Store size={22} color="#9ca3af" />
                  </View>
                );
              })()}
              <View style={styles.brandCardInfo}>
                <Text style={styles.brandCardName} numberOfLines={1}>{campaign.brand.name}</Text>
                {campaign.brand.categories && campaign.brand.categories.length > 0 && (
                  <Text style={styles.brandCardCategory} numberOfLines={1}>
                    {campaign.brand.categories.map(c => c.name).join(', ')}
                  </Text>
                )}
              </View>
            </View>
            <ChevronRight size={20} color="#d1d5db" />
          </TouchableOpacity>
        )}

        {/* Content Container */}
        <View style={styles.detailsWrapper}>
          
          {/* Campaign Period */}
          <View style={styles.section}>
            <View style={[styles.iconBox, { backgroundColor: '#eef2ff', borderColor: '#e0e7ff' }]}>
              <Calendar color="#f97316" size={22} />
            </View>
            <View style={styles.sectionTextContent}>
              <Text style={styles.sectionLabel}>KAMPANYA DÖNEMİ</Text>
              <Text style={styles.sectionValue}>{startDate} - {endDate}</Text>
            </View>
          </View>

          {/* Campaign Conditions */}
          <View style={styles.section}>
            <View style={[styles.iconBox, { backgroundColor: '#eef2ff', borderColor: '#e0e7ff' }]}>
              <FileText color="#f97316" size={22} />
            </View>
            <View style={styles.sectionTextContent}>
              <Text style={styles.sectionLabel}>KAMPANYA KOŞULLARI</Text>
              <View style={styles.conditionsList}>
                 <Text style={styles.conditionItem}>• {stripHtml(campaign.description)}</Text>
                 {campaign.terms_conditions && (
                   <Text style={styles.conditionItem}>• {stripHtml(campaign.terms_conditions)}</Text>
                 )}
              </View>
            </View>
          </View>

          {/* Valid Branches */}
          <View style={styles.section}>
            <View style={[styles.iconBox, { backgroundColor: '#eef2ff', borderColor: '#e0e7ff' }]}>
              <MapPin color="#f97316" size={22} />
            </View>
            <View style={styles.sectionTextContent}>
              <Text style={styles.sectionLabel}>GEÇERLİ ŞUBELER</Text>
              {(!campaign.brand_locations || campaign.brand_locations.length === 0) ? (
                <Text style={styles.sectionValue}>Tüm Şubeler</Text>
              ) : (
                <View style={styles.branchList}>
                  {campaign.brand_locations.map((loc, index) => (
                    <View key={loc.id || index} style={styles.branchChip}>
                      <MapPin size={14} color="#f97316" />
                      <Text style={styles.branchChipText}>
                        {loc.name}{loc.district ? ` - ${loc.district}` : ''}{loc.city ? `, ${loc.city}` : ''}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight,
  },
  headerContent: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f3f4f6',
    // Subtle shadow for buttons
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerRightButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    height: 380,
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
    bottom: 30,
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
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 38,
  },
  // Brand Card
  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: -28,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    zIndex: 10,
  },
  brandCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandCardLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  brandCardLogoPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandCardInfo: {
    marginLeft: 12,
    flex: 1,
  },
  brandCardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  brandCardCategory: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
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
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#e0e7ff',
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
  branchList: {
    gap: 8,
    marginTop: 4,
  },
  branchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#eef2ff',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  branchChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
});

