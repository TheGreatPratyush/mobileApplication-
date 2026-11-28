import React, { useState, useEffect } from 'react';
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
import EmptyState from '../../components/EmptyState';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { shippingService } from '../../services/shippingService';
import { formatCurrency } from '../../utils/formatters';

export default function CartScreen({ navigation }) {
  const { user } = useAuth();
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, itemCount } = useCart();
  const [destinationCountry, setDestinationCountry] = useState(user?.country || 'United States');
  const [shippingEstimate, setShippingEstimate] = useState(null);

  useEffect(() => {
    async function calcShipping() {
      if (items.length === 0) return;
      try {
        const totalWeight = items.reduce((acc, i) => acc + (i.weight_grams || 600) * i.quantity, 0);
        const res = await shippingService.getEstimate(destinationCountry, totalWeight, items.length, true);
        if (res.success) {
          setShippingEstimate(res);
        }
      } catch (err) {
        console.warn('Cart shipping calculation error:', err);
      }
    }
    calcShipping();
  }, [destinationCountry, items]);

  const handleClearConfirm = () => {
    Alert.alert(
      'Clear Shopping Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  const deliveryFee = shippingEstimate?.total_shipping || (destinationCountry === 'India' ? 120 : 1350);
  const totalPayable = subtotal + deliveryFee;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Export Shopping Cart"
        subtitle={itemCount > 0 ? `${itemCount} authentic craft items` : 'Empty'}
        rightAction={
          itemCount > 0 ? (
            <TouchableOpacity onPress={handleClearConfirm} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          ) : null
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Your Cart is Empty"
          message="Support local artisans across India by adding Kumartuli idols, Joynagar moa, or handloom Banarasi sarees."
          actionTitle="Explore Regional Crafts"
          onAction={() => navigation.navigate('HomeTab')}
        />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Speed Post Delivery Assurance Notice */}
            <View style={styles.deliveryAssurance}>
              <Ionicons name="airplane" size={18} color={COLORS.forestGreen} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.assuranceTitle}>India Post International Speed Post (EMS)</Text>
                <Text style={styles.assuranceText}>
                  Doorstep postal export delivery across 219 diaspora countries with protective packaging.
                </Text>
              </View>
            </View>

            {/* List of Cart Items */}
            {items.map((item) => (
              <View key={item.id} style={styles.cartItemCard}>
                <Image source={{ uri: item.image }} style={styles.itemImage} />

                <View style={styles.itemInfo}>
                  <Text style={styles.itemOrigin} numberOfLines={1}>
                    {item.origin || 'India'}
                  </Text>
                  <Text style={styles.itemTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatCurrency(item.price)}
                  </Text>

                  {/* Quantity Stepper */}
                  <View style={styles.stepperRow}>
                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity - 1)}
                      style={styles.stepBtn}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Ionicons
                        name={item.quantity === 1 ? 'trash-outline' : 'remove'}
                        size={16}
                        color={item.quantity === 1 ? COLORS.error : COLORS.textPrimary}
                      />
                    </TouchableOpacity>

                    <Text style={styles.quantityText}>{item.quantity}</Text>

                    <TouchableOpacity
                      onPress={() => updateQuantity(item.id, item.quantity + 1)}
                      style={styles.stepBtn}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    >
                      <Ionicons name="add" size={16} color={COLORS.textPrimary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => removeFromCart(item.id)}
                      style={styles.deleteBtn}
                    >
                      <Text style={styles.deleteText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}

            {/* Bill Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Export Consignment Summary</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items Subtotal</Text>
                <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Estimated EMS Postage ({destinationCountry})
                </Text>
                <Text style={styles.summaryValue}>
                  {formatCurrency(deliveryFee)}
                </Text>
              </View>

              <Text style={styles.transitText}>
                Carrier: {shippingEstimate?.carrier || 'India Post International Speed Post'} ({shippingEstimate?.estimated_days || '6-9 business days'})
              </Text>

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalValue}>{formatCurrency(totalPayable)}</Text>
              </View>

              <Text style={styles.disclaimerText}>
                {shippingEstimate?.disclaimer ||
                  'Indicative demonstration estimate — actual international postage charges, customs duties, and delivery times depend on postal rules and destination.'}
              </Text>
            </View>
          </ScrollView>

          {/* Sticky Checkout Button */}
          <View style={styles.footer}>
            <View style={styles.footerPriceCol}>
              <Text style={styles.footerTotalLabel}>Total Estimate</Text>
              <Text style={styles.footerTotalPrice}>{formatCurrency(totalPayable)}</Text>
            </View>

            <CustomButton
              title="Proceed to Checkout"
              onPress={() => navigation.navigate('Checkout')}
              style={styles.checkoutBtn}
              size="lg"
            />
          </View>
        </>
      )}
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
    paddingBottom: 110,
  },
  deliveryAssurance: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successSoft,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  assuranceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  assuranceText: {
    fontSize: 11,
    color: COLORS.forestGreen,
    marginTop: 1,
  },
  cartItemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceWarm,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemOrigin: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.maroon,
    textTransform: 'uppercase',
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 2,
    lineHeight: 18,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 4,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 12,
  },
  deleteBtn: {
    marginLeft: 'auto',
    padding: 4,
  },
  deleteText: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  transitText: {
    fontSize: 11,
    color: COLORS.forestGreen,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  totalValue: {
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
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 26,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 8,
  },
  footerPriceCol: {
    marginRight: 16,
  },
  footerTotalLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  footerTotalPrice: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.primary,
  },
  checkoutBtn: {
    flex: 1,
  },
});
