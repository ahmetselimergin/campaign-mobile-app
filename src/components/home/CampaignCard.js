import React from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Clock } from 'lucide-react-native';
import { getImageUrl } from '../../services/api';

const { width } = Dimensions.get('window');
const HERO_WIDTH = width - 40;

// Helper function to strip HTML tags
const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
};

const CampaignCard = ({ campaign, onPress }) => {

  const imageUrl = campaign.image?.url || 
                   campaign.image?.formats?.large?.url || 
                   campaign.image?.formats?.medium?.url || 
                   campaign.image?.formats?.small?.url || 
                   campaign.image_url;
  
  const categories = campaign.brand?.categories || [];
  
  return (
    <TouchableOpacity 
      style={styles.heroCard}
      onPress={() => onPress(campaign)}
    >
      {/* Background Image */}
      {imageUrl ? (
        <Image source={{ uri: getImageUrl(imageUrl) }} style={styles.heroImage} />
      ) : (
        <View style={[styles.heroImage, styles.placeholderImage]}>
          <Text style={styles.placeholderText}>Görsel Yok</Text>
        </View>
      )}
      
      {/* Gradient Overlay */}
      <LinearGradient
        colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.7)']}
        style={styles.heroOverlay}
      >
        {/* Top Row - Discount Badge, Date & Favorite */}
        <View style={styles.heroTopRow}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgePercent}>%{campaign.discount_code}</Text>
          </View>
          
          <View style={styles.heroDateBadge}>
            <Text style={styles.heroDateText}>
              {new Date(campaign.start_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} - {new Date(campaign.end_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
            </Text>
          </View>
        </View>

        {/* Bottom Info */}
        <View style={styles.heroBottomInfo}>
          <View style={styles.heroTextContainer}>
            {/* Category Tags */}
            {categories.length > 0 && (
              <View style={styles.heroCategoryTags}>
                {categories.slice(0, 2).map((cat) => (
                  <View key={cat.id} style={[styles.heroCategoryTag, { backgroundColor: cat.backgroundColor || '#f97316' }]}>
                    <Text style={styles.heroCategoryTagText}>{cat.name}</Text>
                  </View>
                ))}
              </View>
            )}
            <Text style={styles.heroTitle}>{campaign.title}</Text>
            <Text style={styles.heroSubtitle} numberOfLines={1}>{stripHtml(campaign.description)}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    width: HERO_WIDTH,
    height: 220,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
    backgroundColor: '#eee',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#9ca3af',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 20,
    justifyContent: 'space-between',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroBadge: {
    backgroundColor: '#f97316',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  heroBadgePercent: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  heroBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  heroDateBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  heroDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  heroBottomInfo: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  heroTextContainer: {
    flex: 1,
  },
  heroCategoryTags: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  heroCategoryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  heroCategoryTagText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#e5e7eb',
  },
  heroArrowBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
});

export default CampaignCard;

