import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export default function CategoryCard({ category, isSelected, onSelect }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelect(category.slug)}
      style={[
        styles.card,
        isSelected && styles.cardSelected,
      ]}
    >
      <Ionicons
        name={category.icon || 'star-outline'}
        size={18}
        color={isSelected ? '#FFFFFF' : COLORS.maroon}
        style={styles.icon}
      />
      <Text
        style={[
          styles.text,
          isSelected && styles.textSelected,
        ]}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  icon: {
    marginRight: 6,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  textSelected: {
    color: '#FFFFFF',
  },
});
