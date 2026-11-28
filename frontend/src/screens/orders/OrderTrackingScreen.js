import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import CustomButton from '../../components/CustomButton';
import OrderTimeline from '../../components/OrderTimeline';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { orderService } from '../../services/orderService';
import { notificationService } from '../../services/notificationService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function OrderTrackingScreen({ route, navigation }) {
  const { orderId } = route.params || {};

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      setError(null);
      const res = await orderService.getOrderById(orderId);
      if (res.success && res.order) {
        setOrder(res.order);
      } else {
        setError(res.message || 'Order not found');
      }
    } catch (err) {
      console.error('Fetch order tracking error:', err);
      setError(err.message || 'Could not fetch order');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Demo status lifecycle simulator: Confirmed -> Processing -> Shipped -> Delivered
  const handleAdvanceStatus = async (nextStatus) => {
    if (!order) return;
    setUpdating(true);
    try {
      const res = await orderService.updateOrderStatus(order.id, nextStatus);
      if (res.success && res.order) {
        setOrder(res.order);

        // Send local notification for the milestone
        if (nextStatus === 'Shipped') {
          await notificationService.notifyOrderShipped(res.order);
        } else if (nextStatus === 'Delivered') {
          await notificationService.notifyOrderDelivered(res.order);
        }

        Alert.alert('Status Updated', `Order #${order.id} is now ${nextStatus}.`);
      }
    } catch (err) {
      Alert.alert('Update Failed', err.message || 'Could not update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? An automatic refund will be credited.',
      [
        { text: 'Keep Order', style: 'cancel' },
        {
          text: 'Confirm Cancellation',
          style: 'destructive',
          onPress: () => handleAdvanceStatus('Cancelled'),
        },
      ]
    );
  };

  if (loading) {
    return <LoadingState message="Tracking India Post shipment..." />;
  }

  if (error || !order) {
    return <ErrorState message={error || 'Order record missing'} onRetry={fetchOrder} />;
  }

  const isCancelled = order.status === 'Cancelled';
  const isDelivered = order.status === 'Delivered';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title={`Order #${order.id}`}
        subtitle={`Placed on ${formatDate(order.created_at)}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Speed Post Live Status Card */}
        <View style={styles.speedPostHeaderCard}>
          <View style={styles.postLogoRow}>
            <View style={styles.postLogoCircle}>
              <Ionicons name="mail" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.postHeaderTextCol}>
              <Text style={styles.postProviderTitle}>{order.courier || 'India Post Speed Post'}</Text>
              <Text style={styles.postTrackingNum}>
                Consignment No: <Text style={styles.trackingBold}>{order.tracking_number || 'IP883920194IN'}</Text>
              </Text>
            </View>
            <OrderStatusBadge status={order.status} />
          </View>
        </View>

        {/* Live Timeline Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Dispatch Timeline</Text>
          <OrderTimeline currentStatus={order.status} />
        </View>

        {/* Academic Demo Interactive Controls */}
        <View style={styles.demoControlBox}>
          <View style={styles.demoHeaderRow}>
            <Ionicons name="flask-outline" size={16} color={COLORS.maroon} />
            <Text style={styles.demoControlTitle}>Rubric Lifecycle Simulator</Text>
          </View>
          <Text style={styles.demoControlDesc}>
            Test the real-time order lifecycle & trigger notifications:
          </Text>

          <View style={styles.statusButtonRow}>
            <TouchableOpacity
              style={[styles.simBtn, order.status === 'Processing' && styles.simBtnDisabled]}
              disabled={updating || isCancelled}
              onPress={() => handleAdvanceStatus('Processing')}
            >
              <Text style={styles.simBtnText}>→ Processing</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.simBtn, order.status === 'Shipped' && styles.simBtnDisabled]}
              disabled={updating || isCancelled}
              onPress={() => handleAdvanceStatus('Shipped')}
            >
              <Text style={styles.simBtnText}>→ Shipped</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.simBtn, order.status === 'Delivered' && styles.simBtnDisabled]}
              disabled={updating || isCancelled}
              onPress={() => handleAdvanceStatus('Delivered')}
            >
              <Text style={styles.simBtnText}>→ Delivered</Text>
            </TouchableOpacity>
          </View>

          {!isCancelled && !isDelivered ? (
            <TouchableOpacity
              style={styles.cancelLink}
              onPress={handleCancelOrder}
              disabled={updating}
            >
              <Text style={styles.cancelLinkText}>Cancel This Order</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Ordered Craft Items */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ordered Items ({order.items?.length || 0})</Text>
          {order.items?.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.itemThumb} />
              ) : null}
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.itemMeta}>
                  Qty: {item.quantity} • Origin: {item.origin || 'India'}
                </Text>
                <Text style={styles.itemPrice}>
                  {formatCurrency(item.price * item.quantity)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Delivery Destination & Contact Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery Destination</Text>
          <View style={styles.addressBox}>
            <Ionicons name="location-outline" size={18} color={COLORS.primary} style={styles.addrIcon} />
            <View style={styles.addressTextCol}>
              <Text style={styles.recipientName}>{order.user_name}</Text>
              <Text style={styles.recipientPhone}>{order.user_phone}</Text>
              <Text style={styles.addressLine}>{order.delivery_address}</Text>
            </View>
          </View>
        </View>

        {/* Payment Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payment Summary</Text>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Mode</Text>
            <Text style={styles.summaryValue}>{order.payment_method}</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Payment Status</Text>
            <Text style={[styles.summaryValue, { color: COLORS.forestGreen }]}>{order.payment_status}</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatCurrency(order.subtotal)}</Text>
          </View>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryLabel}>India Post Speed Post</Text>
            <Text style={styles.summaryValue}>{order.delivery_fee === 0 ? 'FREE' : formatCurrency(order.delivery_fee)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryLine}>
            <Text style={styles.totalTitle}>Total Amount</Text>
            <Text style={styles.totalValue}>{formatCurrency(order.total)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  speedPostHeaderCard: {
    backgroundColor: COLORS.maroon,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  postLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postLogoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  postHeaderTextCol: {
    flex: 1,
  },
  postProviderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.goldLight,
  },
  postTrackingNum: {
    fontSize: 11,
    color: '#F0E6D2',
    marginTop: 2,
  },
  trackingBold: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  demoControlBox: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  demoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  demoControlTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.maroon,
    marginLeft: 6,
  },
  demoControlDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginVertical: 6,
  },
  statusButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  simBtn: {
    flex: 1,
    backgroundColor: COLORS.maroon,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  simBtnDisabled: {
    opacity: 0.5,
  },
  simBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cancelLink: {
    alignSelf: 'center',
    marginTop: 10,
    padding: 4,
  },
  cancelLinkText: {
    color: COLORS.error,
    fontSize: 12,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemThumb: {
    width: 54,
    height: 54,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceWarm,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  itemMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 3,
  },
  addressBox: {
    flexDirection: 'row',
  },
  addrIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  addressTextCol: {
    flex: 1,
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  recipientPhone: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addressLine: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
    marginTop: 4,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  totalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
});
