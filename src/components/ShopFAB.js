import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Store } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';

export default function ShopFAB() {
  const { user } = useAuth();
  const navigation = useNavigation();
  
  // Use same check as AppNavigator
  // Check if user has a brand and if it's approved
  const isBrandOwner = user?.brand && user?.brand?.is_approved === true;

  const handleFabPress = () => {
    try {
      // Navigate to MyBrand screen in Stack Navigator
      navigation.navigate('MyBrand');
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback: try to get parent navigator (Stack Navigator)
      try {
        const parent = navigation.getParent();
        if (parent) {
          parent.navigate('MyBrand');
        }
      } catch (fallbackError) {
        console.error('Fallback navigation error:', fallbackError);
      }
    }
  };

  // Only show FAB if user is brand owner
  if (!isBrandOwner) {
    return null;
  }

  return (
    <TouchableOpacity 
      style={styles.fab}
      onPress={handleFabPress}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Store color="#fff" size={28} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 25,
    bottom: 100, // Tab bar'ın üstünde (tab bar height: 65 + bottom: 25 + padding: 10)
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 1000,
    // Ensure button is clickable
    pointerEvents: 'auto',
  },
});

