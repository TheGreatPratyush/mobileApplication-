import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

export default function OrderStatusBadge({ status }) {
  const getBadgeConfig = () => {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return {
          bg: COLORS.successSoft,
          text: COLORS.success,
          label: 'Delivered',
        };
      case 'shipped':
        return {
          bg: '#E3F2FD',
          text: COLORS.info,
          label: 'In Transit (India Post)',
        };
      case 'processing':
        return {
          bg: '#FFF8E1',
          text: COLORS.warning,
          label: 'Artisan Hand-Packing',
        };
      case 'confirmed':
        return {
          bg: COLORS.primarySoft,
          text: COLORS.primary,
          label: 'Order Confirmed',
        };
      case 'cancelled':
        return {
          bg: '#FFEBEE',
          text: COLORS.error,
          label: 'Cancelled',
        };
      case 'pending':
      default:
        return {
          bg: COLORS.surfaceWarm,
          text: COLORS.textSecondary,
          label: 'Pending',
        };
    }
  };

  const config = getBadgeConfig();

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
