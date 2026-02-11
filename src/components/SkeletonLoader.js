import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export const SkeletonBox = ({ width: boxWidth, height, borderRadius = 8, style }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: boxWidth,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const CampaignCardSkeleton = () => {
  return (
    <View style={styles.campaignCardSkeleton}>
      <SkeletonBox width={width - 40} height={280} borderRadius={16} />
    </View>
  );
};

export const CategorySkeleton = () => {
  return (
    <View style={styles.categorySkeleton}>
      {[1, 2, 3, 4, 5, 6].map((_, index) => (
        <View key={index} style={styles.categoryItem}>
          <SkeletonBox width={48} height={48} borderRadius={24} />
          <SkeletonBox width={50} height={12} borderRadius={6} style={{ marginTop: 8 }} />
        </View>
      ))}
    </View>
  );
};

export const HeaderSkeleton = () => {
  return (
    <View style={styles.headerSkeleton}>
      <View style={styles.headerTop}>
        <View>
          <SkeletonBox width={80} height={12} borderRadius={6} />
          <SkeletonBox width={120} height={16} borderRadius={6} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={40} height={40} borderRadius={20} />
      </View>
      <SkeletonBox width="100%" height={56} borderRadius={16} style={{ marginTop: 20 }} />
    </View>
  );
};

export const ProfileSkeleton = () => {
  return (
    <View style={styles.profileSkeleton}>
      {/* Header */}
      <View style={styles.profileHeader}>
        <SkeletonBox width={40} height={40} borderRadius={20} />
        <SkeletonBox width={100} height={20} borderRadius={10} />
        <View style={{ width: 40 }} />
      </View>

      {/* Profile Info */}
      <View style={styles.profileInfo}>
        <View style={styles.profileRow}>
          <SkeletonBox width={80} height={80} borderRadius={40} />
          <View style={styles.profileText}>
            <SkeletonBox width={150} height={20} borderRadius={10} />
            <SkeletonBox width={100} height={14} borderRadius={7} style={{ marginTop: 8 }} />
          </View>
        </View>
      </View>

      {/* Saved Campaigns */}
      <View style={styles.savedSection}>
        <View style={styles.sectionHeader}>
          <SkeletonBox width={200} height={20} borderRadius={10} />
          <SkeletonBox width={80} height={14} borderRadius={7} />
        </View>
        <View style={styles.campaignsRow}>
          {[1, 2].map((_, index) => (
            <SkeletonBox
              key={index}
              width={(width - 56) * 0.65}
              height={200}
              borderRadius={16}
              style={{ marginRight: 16 }}
            />
          ))}
        </View>
      </View>

      {/* Settings */}
      <View style={styles.settingsSection}>
        <SkeletonBox width={150} height={20} borderRadius={10} style={{ marginBottom: 16 }} />
        {[1, 2, 3].map((_, index) => (
          <View key={index} style={styles.settingItem}>
            <SkeletonBox width={52} height={52} borderRadius={14} />
            <View style={{ flex: 1, marginLeft: 16 }}>
              <SkeletonBox width="60%" height={16} borderRadius={8} />
              <SkeletonBox width="80%" height={12} borderRadius={6} style={{ marginTop: 6 }} />
            </View>
            <SkeletonBox width={24} height={24} borderRadius={12} />
          </View>
        ))}
      </View>
    </View>
  );
};

export const CampaignDetailSkeleton = () => {
  return (
    <View style={styles.detailSkeleton}>
      {/* Header */}
      <View style={styles.detailHeader}>
        <SkeletonBox width={44} height={44} borderRadius={22} />
        <SkeletonBox width={150} height={20} borderRadius={10} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SkeletonBox width={44} height={44} borderRadius={22} />
          <SkeletonBox width={44} height={44} borderRadius={22} />
        </View>
      </View>

      {/* Hero Image */}
      <SkeletonBox width={width} height={300} borderRadius={0} />

      {/* Content */}
      <View style={styles.detailContent}>
        <SkeletonBox width="80%" height={24} borderRadius={12} />
        <SkeletonBox width="100%" height={16} borderRadius={8} style={{ marginTop: 12 }} />
        <SkeletonBox width="100%" height={16} borderRadius={8} style={{ marginTop: 8 }} />
        <SkeletonBox width="70%" height={16} borderRadius={8} style={{ marginTop: 8 }} />

        <View style={styles.detailRow}>
          {[1, 2, 3].map((_, index) => (
            <SkeletonBox key={index} width={100} height={60} borderRadius={12} />
          ))}
        </View>

        <SkeletonBox width="100%" height={100} borderRadius={12} style={{ marginTop: 20 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#e1e8ed',
  },
  campaignCardSkeleton: {
    marginBottom: 16,
  },
  categorySkeleton: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  categoryItem: {
    alignItems: 'center',
    width: 56,
  },
  headerSkeleton: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileSkeleton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  profileInfo: {
    backgroundColor: '#fff',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileText: {
    flex: 1,
    marginLeft: 16,
  },
  savedSection: {
    marginTop: 16,
    paddingVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  campaignsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  settingsSection: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  detailSkeleton: {
    flex: 1,
    backgroundColor: '#fff',
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  detailContent: {
    padding: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
});

