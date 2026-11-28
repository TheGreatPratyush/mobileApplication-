import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

const STEPS = [
  { key: 'Confirmed', label: 'Order Confirmed', desc: 'Verified and queued with artisan' },
  { key: 'Processing', label: 'Artisan Packaging', desc: 'Crafted & packed in protective padding' },
  { key: 'Shipped', label: 'Handed to India Post', desc: 'Speed Post dispatched' },
  { key: 'Delivered', label: 'Delivered to Doorstep', desc: 'Package received by customer' },
];

export default function OrderTimeline({ currentStatus }) {
  const isCancelled = currentStatus?.toLowerCase() === 'cancelled';

  if (isCancelled) {
    return (
      <View style={styles.cancelledContainer}>
        <Ionicons name="close-circle" size={32} color={COLORS.error} />
        <View style={styles.cancelledTextContainer}>
          <Text style={styles.cancelledTitle}>Order Cancelled</Text>
          <Text style={styles.cancelledDesc}>This order has been cancelled and refund initiated.</Text>
        </View>
      </View>
    );
  }

  const getStepIndex = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 0;
      case 'processing':
        return 1;
      case 'shipped':
        return 2;
      case 'delivered':
        return 3;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <View style={styles.container}>
      {STEPS.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === STEPS.length - 1;

        return (
          <View key={step.key} style={styles.stepRow}>
            {/* Left icon & connecting line */}
            <View style={styles.indicatorColumn}>
              <View
                style={[
                  styles.circle,
                  isCompleted && styles.circleCompleted,
                  isCurrent && styles.circleCurrent,
                ]}
              >
                {isCompleted ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : (
                  <View style={styles.dot} />
                )}
              </View>

              {!isLast ? (
                <View
                  style={[
                    styles.line,
                    index < currentIndex && styles.lineCompleted,
                  ]}
                />
              ) : null}
            </View>

            {/* Right text details */}
            <View style={styles.contentColumn}>
              <Text
                style={[
                  styles.stepTitle,
                  isCurrent && styles.stepTitleCurrent,
                  !isCompleted && styles.stepTitlePending,
                ]}
              >
                {step.label}
              </Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 56,
  },
  indicatorColumn: {
    alignItems: 'center',
    width: 28,
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#DFD8D1',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  circleCompleted: {
    backgroundColor: COLORS.forestGreen,
  },
  circleCurrent: {
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.primaryLight,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#E8DFD8',
    marginVertical: 4,
  },
  lineCompleted: {
    backgroundColor: COLORS.forestGreen,
  },
  contentColumn: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 16,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  stepTitleCurrent: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  stepTitlePending: {
    color: COLORS.textMuted,
  },
  stepDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cancelledContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 16,
    borderRadius: 12,
  },
  cancelledTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  cancelledTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.error,
  },
  cancelledDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
