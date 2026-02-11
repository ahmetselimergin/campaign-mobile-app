import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { MapPin, Bell, Search, ChevronDown, SlidersHorizontal } from 'lucide-react-native';

const HomeHeader = ({ locationAddress, searchQuery, onSearchChange, onFilterPress, onNotificationPress, unreadCount = 0 }) => {
  return (
    <View style={styles.header}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.locationBtn}>
          <MapPin size={20} color="#f97316" />
          <View style={styles.locationTextContainer}>
            <Text style={styles.locationLabel}>Konum</Text>
            <View style={styles.locationRow}>
              <Text style={styles.locationText} numberOfLines={1}>
                {locationAddress}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.notificationBtn} onPress={onNotificationPress}>
          <Bell size={24} color="#1f2937" />
          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Greeting */}
      {/* <View style={styles.greetingContainer}>
        <Text style={styles.greeting}>Merhaba! 👋</Text>
        <Text style={styles.subGreeting}>Senin için kişiselleştirildi</Text>
      </View> */}

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchContainer}>
          <Search size={22} color="#9ca3af" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Kategori, kampanya veya marka ara..."
            placeholderTextColor="#9ca3af"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
          <TouchableOpacity style={styles.filterBtn} onPress={onFilterPress}>
            <SlidersHorizontal size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationTextContainer: {
    marginLeft: 8,
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginRight: 4,
    flex: 1,
  },
  notificationBtn: {
    padding: 8,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  greetingContainer: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  searchWrapper: {
    marginBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1f2937',
    marginLeft: 10,
  },
  filterBtn: {
    padding: 8,
  },
});

export default HomeHeader;

