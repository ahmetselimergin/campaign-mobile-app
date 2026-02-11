import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';
import DynamicIcon from '../DynamicIcon';

const CategoryModal = ({
  visible,
  categories,
  selectedCategories,
  onCategoryPress,
  onClearFilters,
  onApplyFilters,
  onClose
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.allCategoriesModal}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Kategoriler</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={24} color="#1f2937" />
            </TouchableOpacity>
          </View>
          
          {/* Sub Header - Selected Count */}
          <View style={styles.modalSubHeader}>
            <Text style={styles.modalSubHeaderText}>
              {selectedCategories.length === 0 
                ? 'Tüm kampanyalar gösteriliyor' 
                : `${selectedCategories.length} kategori seçili`}
            </Text>
            {selectedCategories.length > 0 && (
              <TouchableOpacity onPress={onClearFilters}>
                <Text style={styles.clearFiltersText}>Temizle</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {/* Category List */}
          <ScrollView style={styles.modalContent}>
            {categories.map((cat) => {
              const bgColor = cat.backgroundColor || '#f97316';
              const isSelected = selectedCategories.includes(cat.name);
              
              return (
                <TouchableOpacity 
                  key={cat.id}
                  style={[
                    styles.categoryListItem, 
                    isSelected && styles.activeCategoryListItem
                  ]}
                  onPress={() => onCategoryPress(cat.name)}
                >
                  <View style={[
                    styles.categoryListIconWrapper,
                    isSelected && { backgroundColor: bgColor }
                  ]}>
                    <DynamicIcon 
                      name={cat.icon} 
                      size={24} 
                      color={isSelected ? '#ffffff' : '#f97316'} 
                    />
                  </View>
                  <Text style={[
                    styles.categoryListText,
                    { color: isSelected ? bgColor : '#1f2937' }
                  ]}>
                    {cat.name}
                  </Text>
                  {isSelected && (
                    <View style={[styles.checkmark, { backgroundColor: bgColor }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Footer - Apply Button */}
          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={onApplyFilters}
            >
              <Text style={styles.applyButtonText}>
                {selectedCategories.length === 0 ? 'Tümünü Göster' : 'Uygula'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  allCategoriesModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20,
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
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  modalSubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalSubHeaderText: {
    fontSize: 14,
    color: '#6b7280',
  },
  clearFiltersText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f97316',
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  categoryListItem: {
    flexDirection: 'row',
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  activeCategoryListItem: {
    backgroundColor: '#fff7ed',
  },
  categoryListIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 48,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryListText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  applyButton: {
    backgroundColor: '#f97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});

export default CategoryModal;

