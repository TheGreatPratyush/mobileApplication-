import React, { useState, useEffect } from 'react';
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
import { shippingService } from '../../services/shippingService';
import { notificationService } from '../../services/notificationService';
import { formatCurrency } from '../../utils/formatters';

const DESTINATION_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'United Arab Emirates',
  'Singapore',
  'Germany',
  'India',
];

const PAYMENT_OPTIONS = [
  { id: 'intl_card', label: 'International Credit / Debit Card (Simulated)', icon: 'card-outline', badge: 'Global' },
  { id: 'upi', label: 'UPI / Google Pay (INR Accounts)', icon: 'phone-portrait-outline', badge: 'Instant' },
  { id: 'vpp', label: 'India Post VPP (Cash on Delivery in India)', icon: 'mail-outline', badge: 'Domestic' },
];

export default function CheckoutScreen({ navigation }) {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  const [destinationCountry, setDestinationCountry] = useState(user?.country || 'United States');
  const [fullName, setFullName] = useState(user?.name || 'Priya Sharma');
  const [email, setEmail] = useState(user?.email || 'demo@bharatbazaar.com');
  const [phone, setPhone] = useState(user?.phone || '+1 408 555 0192');
  const [address, setAddress] = useState(
    user?.address || '428 Magnolia Blossom Way, San Jose, CA 95134, USA'
  );
  const [selectedPayment, setSelectedPayment] = useState('intl_card');

  // Shipping calculation state
  const [shippingEstimate, setShippingEstimate] = useState(null);
  const [calculatingShipping, setCalculatingShipping] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Recalculate shipping whenever destination country changes
  useEffect(() => {
    async function calcShipping() {
      setCalculatingShipping(true);
      try {
        const totalWeight = items.reduce((acc, i) => acc + (i.weight_grams || 600) * i.quantity, 0);
        const res = await shippingService.getEstimate(destinationCountry, totalWeight, items.length, true);
        if (res.success) {
          setShippingEstimate(res);
        }
      } catch (err) {
        console.warn('Error calculating shipping:', err);
      } finally {
        setCalculatingShipping(false);
      }
    }
    calcShipping();
  }, [destinationCountry, items]);

  const deliveryFee = shippingEstimate?.postage_charge || 1200;
  const handlingFee = shippingEstimate?.handling_charge || 150;
  const finalTotal = subtotal + deliveryFee + handlingFee;

  const handleConfirmOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Address Required', 'Please enter a valid international delivery address.');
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
        destination_country: destinationCountry,
        payment_method: PAYMENT_OPTIONS.find((p) => p.id === selectedPayment)?.label || 'International Card',
        user_name: fullName,
        user_email: email,
        user_phone: phone,
        subtotal,
        delivery_fee: deliveryFee,
        handling_fee: handlingFee,
        total: finalTotal,
        total_weight_grams: shippingEstimate?.weight_grams || 800,
      };

      const res = await orderService.createOrder(orderPayload);
      if (res.success && res.order) {
        clearCart();
        await notificationService.notifyOrderConfirmed(res.order);

        Alert.alert(
          'Export Order Placed! 🎉',
          `Order #${res.order.id} confirmed for export to ${destinationCountry}!\nConsignment Tracking: ${res.order.tracking_number}\nCarrier: ${shippingEstimate?.carrier || 'India Post EMS'}`,
          [
            {
              text: 'Track Postal Shipment',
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
        title="International Postal Checkout"
        subtitle={`Delivering to: ${destinationCountry}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Country Selector */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="airplane" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Destination Country</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countryScroll}>
            {DESTINATION_COUNTRIES.map((c) => {
              const isSelected = destinationCountry === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.countryChip, isSelected && styles.countryChipSelected]}
                  onPress={() => setDestinationCountry(c)}
                >
                  <Text style={[styles.countryChipText, isSelected && styles.countryChipTextSelected]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Postal Rate Estimate Details */}
          {shippingEstimate ? (
            <View style={styles.rateNoticeBox}>
              <Ionicons name="shield-checkmark" size={16} color={COLORS.forestGreen} />
              <View style={styles.rateNoticeTextCol}>
                <Text style={styles.rateNoticeTitle}>{shippingEstimate.carrier}</Text>
                <Text style={styles.rateNoticeSub}>
                  Est. Delivery: {shippingEstimate.estimated_days} • Weight: {shippingEstimate.weight_grams}g
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        {/* Section: Delivery Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={18} color={COLORS.maroon} />
            <Text style={styles.cardTitle}>International Delivery Address</Text>
          </View>

          <Text style={styles.label}>Recipient Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Full Name"
          />

          <Text style={[styles.label, { marginTop: 10 }]}>Contact Phone (for Postal SMS Alerts)</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+1 / +44 Phone Number"
            keyboardType="phone-pad"
          />

          <Text style={[styles.label, { marginTop: 10 }]}>Complete Street, Apartment, City, State/Province, Postal Code</Text>
          <TextInput
            style={styles.textArea}
            value={address}
            onChangeText={setAddress}
            placeholder="House/Apt No., Street, City, State, ZIP/Postal Code"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Section: Simulated Payment Selection */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="wallet-outline" size={18} color={COLORS.gold} />
            <Text style={styles.cardTitle}>Payment Method (Simulated Academic Demo)</Text>
          </View>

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

        {/* Section: Financial Summary with Official Disclaimer */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="receipt-outline" size={18} color={COLORS.textPrimary} />
            <Text style={styles.cardTitle}>Consignment Cost Breakdown</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Items Subtotal ({items.length} items)</Text>
            <Text style={styles.rowVal}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>India Post International EMS Postage</Text>
            <Text style={styles.rowVal}>{formatCurrency(deliveryFee)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Protective Export Packaging & Cushioning</Text>
            <Text style={styles.rowVal}>{formatCurrency(handlingFee)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={[styles.row, { marginTop: 4 }]}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalVal}>{formatCurrency(finalTotal)}</Text>
          </View>

          {/* Official Disclaimer (Problem statement requirement) */}
          <Text style={styles.disclaimerText}>
            {shippingEstimate?.disclaimer ||
              'Indicative demonstration estimate — actual international postage charges, customs duties, and delivery times depend on postal rules and destination.'}
          </Text>
        </View>

        {/* Submit Order Button */}
        <CustomButton
          title={`Confirm Export Order • ${formatCurrency(finalTotal)}`}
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
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  countryScroll: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  countryChip: {
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  countryChipText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  countryChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  rateNoticeBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.successSoft,
    padding: 10,
    borderRadius: 10,
    marginTop: 6,
    alignItems: 'center',
  },
  rateNoticeTextCol: {
    marginLeft: 8,
    flex: 1,
  },
  rateNoticeTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  rateNoticeSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 65,
    textAlignVertical: 'top',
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
    fontSize: 12,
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
    fontSize: 9,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rowLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  rowVal: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  disclaimerText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontStyle: 'italic',
    lineHeight: 14,
    marginTop: 10,
  },
  confirmBtn: {
    marginTop: 6,
  },
});
