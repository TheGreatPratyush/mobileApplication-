import React from 'react';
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
import { formatCurrency } from '../../utils/formatters';

export default function CartScreen({ navigation }) {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, deliveryFee, total, itemCount } = useCart();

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

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Shopping Cart"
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
          message="Support local artisans across India by adding handloom sarees, terracotta, or metalcrafts to your cart."
          actionTitle="Explore Crafts"
          onAction={() => navigation.navigate('HomeTab')}
        />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Speed Post Delivery Assurance Notice */}
            <View style={styles.deliveryAssurance}>
              <Ionicons name="shield-checkmark" size={18} color={COLORS.forestGreen} />
              <Text style={styles.assuranceText}>
                Safe delivery insured by India Post Speed Post with tamper-proof packaging.
              </Text>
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
              <Text style={styles.summaryTitle}>Bill Breakdown</Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Items Subtotal</Text>
                <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>India Post Speed Post</Text>
                <Text style={[styles.summaryValue, deliveryFee === 0 && styles.freeShipping]}>
                  {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                </Text>
              </View>

              {subtotal < 2500 ? (
                <Text style={styles.freeNotice}>
                  Add {formatCurrency(2500 - subtotal)} more for free nationwide delivery!
                </Text>
              ) : null}

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
              </View>
            </View>
          </ScrollView>

          {/* Sticky Checkout Button */}
          <View style={styles.footer}>
            <View style={styles.footerPriceCol}>
              <Text style={styles.footerTotalLabel}>Total Amount</Text>
              <Text style={styles.footerTotalPrice}>{formatCurrency(total)}</Text>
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
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
  },
  assuranceText: {
    fontSize: 12,
    color: COLORS.forestGreen,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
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
    width: 84,
    height: 84,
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
  freeShipping: {
    color: COLORS.forestGreen,
    fontWeight: '700',
  },
  freeNotice: {
    fontSize: 11,
    color: COLORS.warning,
    marginTop: 2,
    marginBottom: 8,
    fontStyle: 'italic',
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
