import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import DynamicIcon from '../DynamicIcon';

const CategorySection = ({ 
  categories, 
  selectedCategories, 
  onCategoryPress,
  onShowAllPress 
}) => {
  return (
    <View style={styles.categoriesSection}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {categories.map((cat) => {
          const bgColor = cat.backgroundColor || '#f97316';
          const isSelected = selectedCategories.includes(cat.name);
          
          return (
            <TouchableOpacity 
              key={cat.id} 
              style={[
                styles.chip,
                isSelected && { backgroundColor: bgColor, borderColor: bgColor }
              ]}
              onPress={() => onCategoryPress(cat.name)}
              activeOpacity={0.7}
            >
              <DynamicIcon 
                name={cat.icon} 
                size={16} 
                color={isSelected ? '#ffffff' : '#f97316'} 
              />
              <Text style={[
                styles.chipText,
                isSelected && { color: '#ffffff' }
              ]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity 
          style={styles.moreChip}
          onPress={onShowAllPress}
          activeOpacity={0.7}
        >
          <Text style={styles.moreChipText}>Daha Fazla</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  categoriesSection: {
    marginBottom: 16,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  moreChip: {
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  moreChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f97316',
  },
});

export default CategorySection;
