import React from 'react';
import {
  View,
  Text,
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
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to log out of BharatBazaar?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Welcome');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Patron Profile"
        subtitle="BharatBazaar Artisan Network"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitials}>
              {user ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2) : 'BB'}
            </Text>
          </View>

          <View style={styles.userInfoCol}>
            <Text style={styles.userName}>{user ? user.name : 'Guest Patron'}</Text>
            <Text style={styles.userEmail}>{user ? user.email : 'Browsing without account'}</Text>
            <View style={styles.roleBadge}>
              <Ionicons name="sparkles" size={12} color={COLORS.gold} />
              <Text style={styles.roleText}>Verified Diaspora Patron</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats Grid */}
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statBox}
            onPress={() => navigation.navigate('OrdersTab')}
          >
            <Ionicons name="receipt-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statNum}>Orders</Text>
            <Text style={styles.statLabel}>Dispatches</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statBox}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="cart-outline" size={20} color={COLORS.maroon} />
            <Text style={styles.statNum}>{itemCount}</Text>
            <Text style={styles.statLabel}>In Cart</Text>
          </TouchableOpacity>

          <View style={styles.statBox}>
            <Ionicons name="heart-outline" size={20} color={COLORS.gold} />
            <Text style={styles.statNum}>{wishlistCount}</Text>
            <Text style={styles.statLabel}>Saved Crafts</Text>
          </View>
        </View>

        {/* Section 1: Artisan Selling & Uploads */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Artisan Studio & Selling</Text>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('SellerUpload')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.primarySoft }]}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Upload Craft Product</Text>
              <Text style={styles.menuSub}>Test ImagePicker hardware permissions & publish</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('Chat', { conversationId: 'cnv-01' })}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.goldSoft }]}>
              <Ionicons name="chatbubbles-outline" size={18} color={COLORS.gold} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Artisan Conversations</Text>
              <Text style={styles.menuSub}>Direct chat with cluster weavers & craftsmen</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Section 2: Account Details & Delivery Addresses */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Account & Delivery</Text>

          <View style={styles.menuRow}>
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.surfaceWarm }]}>
              <Ionicons name="location-outline" size={18} color={COLORS.textPrimary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Saved Delivery Address</Text>
              <Text style={styles.menuSub} numberOfLines={2}>
                {user?.address || 'Indiranagar, Bengaluru, Karnataka - 560038'}
              </Text>
            </View>
          </View>

          <View style={styles.menuRow}>
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.surfaceWarm }]}>
              <Ionicons name="mail-outline" size={18} color={COLORS.textPrimary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>India Post Speed Post Tracking</Text>
              <Text style={styles.menuSub}>SMS alerts linked to {user?.phone || '+91 98765 43210'}</Text>
            </View>
          </View>
        </View>

        {/* Section 3: Academic Demo Credentials */}
        <View style={styles.demoBanner}>
          <Ionicons name="school-outline" size={22} color={COLORS.maroon} />
          <View style={styles.demoBannerText}>
            <Text style={styles.demoBannerTitle}>Academic Evaluation Information</Text>
            <Text style={styles.demoBannerDesc}>
              Demo user: demo@bharatbazaar.com / password123.{'\n'}
              Database: Local persistent SQLite with seeded artisans & orders.
            </Text>
          </View>
        </View>

        {/* Logout / Login CTA */}
        {user ? (
          <CustomButton
            title="Sign Out"
            variant="outline"
            onPress={handleLogout}
            style={styles.logoutBtn}
            icon={<Ionicons name="log-out-outline" size={18} color={COLORS.primary} />}
          />
        ) : (
          <CustomButton
            title="Sign In with Account"
            onPress={() => navigation.navigate('Login')}
            style={styles.logoutBtn}
          />
        )}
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  userInfoCol: {
    flex: 1,
    marginLeft: 14,
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.gold,
    marginLeft: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNum: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  menuSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  demoBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    alignItems: 'center',
  },
  demoBannerText: {
    flex: 1,
    marginLeft: 12,
  },
  demoBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.maroon,
  },
  demoBannerDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  logoutBtn: {
    marginTop: 6,
    marginBottom: 20,
  },
});
