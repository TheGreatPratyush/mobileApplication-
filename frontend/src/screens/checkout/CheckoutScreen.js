import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import CustomButton from '../../components/CustomButton';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { notificationService } from '../../services/notificationService';
import { formatCurrency } from '../../utils/formatters';

const PAYMENT_OPTIONS = [
  { id: 'upi', label: 'UPI (Google Pay / PhonePe / BHIM)', icon: 'phone-portrait-outline', badge: 'Instant' },
  { id: 'vpp', label: 'India Post VPP (Cash on Delivery)', icon: 'mail-outline', badge: 'Popular' },
  { id: 'card', label: 'Credit / Debit Card', icon: 'card-outline', badge: 'Secured' },
  { id: 'netbanking', label: 'Net Banking (All Indian Banks)', icon: 'business-outline', badge: 'Direct' },
];

export default function CheckoutScreen({ navigation }) {
  const { user } = useAuth();
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();

  const [fullName, setFullName] = useState(user?.name || 'Priya Sharma');
  const [email, setEmail] = useState(user?.email || 'demo@bharatbazaar.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [address, setAddress] = useState(
    user?.address || 'B-402, Lotus Residency, 12th Main Road, Indiranagar, Bengaluru, Karnataka - 560038'
  );
  const [selectedPayment, setSelectedPayment] = useState('upi');
  const [placingOrder, setPlacingOrder] = useState(false);

  const handleConfirmOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Address Required', 'Please enter a valid delivery address for India Post dispatch.');
      return;
    }

    setPlacingOrder(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({
          product_id: i.id,
          title: i.title,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          origin: i.origin,
          seller_name: i.seller_name,
        })),
        delivery_address: address.trim(),
        payment_method: PAYMENT_OPTIONS.find((p) => p.id === selectedPayment)?.label || 'UPI',
        user_name: fullName,
        user_email: email,
        user_phone: phone,
        subtotal,
        delivery_fee: deliveryFee,
        total,
      };

      const res = await orderService.createOrder(orderPayload);
      if (res.success && res.order) {
        // Clear cart in state & AsyncStorage
        clearCart();

        // Trigger local notification for order confirmation
        await notificationService.notifyOrderConfirmed(res.order);

        Alert.alert(
          'Order Confirmed! 🎉',
          `Order #${res.order.id} placed successfully!\nDispatched via India Post Speed Post.\nTracking: ${res.order.tracking_number}`,
          [
            {
              text: 'Track Order',
              onPress: () => {
                navigation.replace('OrderTracking', { orderId: res.order.id });
              },
            },
          ]
        );
      } else {
        Alert.alert('Checkout Failed', res.message || 'Could not place order.');
      }
    } catch (err) {
      console.error('Order creation error:', err);
      Alert.alert('Checkout Error', err.message || 'Server communication error.');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardView}
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Delivery & Payment"
        subtitle="Speed Post Nationwide Shipping"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Section 1: Delivery Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Shipping Destination</Text>
          </View>

          <Text style={styles.label}>Recipient Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name"
          />

          <Text style={[styles.label, { marginTop: 10 }]}>Contact Phone (for Speed Post SMS updates)</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 Phone Number"
            keyboardType="phone-pad"
          />

          <Text style={[styles.label, { marginTop: 10 }]}>Complete Delivery Address</Text>
          <TextInput
            style={styles.textArea}
            value={address}
            onChangeText={setAddress}
            placeholder="House/Plot, Society, Street, Landmark, City, State, PIN"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Section 2: Simulated Payment Selection */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="wallet-outline" size={18} color={COLORS.gold} />
            <Text style={styles.cardTitle}>Simulated Payment Method</Text>
          </View>
          <Text style={styles.paymentSub}>Select payment mode for academic demonstration (no real charge):</Text>

          {PAYMENT_OPTIONS.map((opt) => {
            const isSelected = selectedPayment === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.paymentOption, isSelected && styles.paymentOptionActive]}
                onPress={() => setSelectedPayment(opt.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={opt.icon}
                  size={20}
                  color={isSelected ? COLORS.primary : COLORS.textSecondary}
                  style={styles.paymentIcon}
                />
                <Text style={[styles.paymentLabel, isSelected && styles.paymentLabelActive]}>
                  {opt.label}
                </Text>
                <View style={styles.paymentBadge}>
                  <Text style={styles.paymentBadgeText}>{opt.badge}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 3: Order Items Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="receipt-outline" size={18} color={COLORS.maroon} />
            <Text style={styles.cardTitle}>Order Summary ({items.length} items)</Text>
          </View>

          {items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.quantity}x {item.title}
              </Text>
              <Text style={styles.itemAmount}>
                {formatCurrency(item.price * item.quantity)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Subtotal</Text>
            <Text style={styles.rowVal}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>India Post Speed Post</Text>
            <Text style={styles.rowVal}>{deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}</Text>
          </View>
          <View style={[styles.row, { marginTop: 4 }]}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalVal}>{formatCurrency(total)}</Text>
          </View>
        </View>

        {/* Submit Button */}
        <CustomButton
          title={`Confirm Order • ${formatCurrency(total)}`}
          onPress={handleConfirmOrder}
          loading={placingOrder}
          size="lg"
          style={styles.confirmBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 70,
    textAlignVertical: 'top',
  },
  paymentSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
    backgroundColor: COLORS.surfaceWarm,
  },
  paymentOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  paymentIcon: {
    marginRight: 10,
  },
  paymentLabel: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  paymentLabelActive: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  paymentBadge: {
    backgroundColor: 'rgba(0,0,0,0.06)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  paymentBadgeText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 13,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 12,
  },
  itemAmount: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  rowLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  rowVal: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  confirmBtn: {
    marginTop: 8,
  },
});
