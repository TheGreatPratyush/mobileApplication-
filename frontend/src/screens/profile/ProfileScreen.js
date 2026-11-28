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
        subtitle="Department of Posts #99 Diaspora Network"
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
              <Ionicons name="airplane" size={11} color={COLORS.primary} />
              <Text style={styles.roleText}>{user?.country || 'United States'} Diaspora Patron</Text>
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

        {/* Section: Diaspora Preferences & Cultural Personalization */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Diaspora & Cultural Settings</Text>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('BuyerPreferences')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.primarySoft }]}>
              <Ionicons name="options-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Diaspora Cultural Preferences</Text>
              <Text style={styles.menuSub}>Destination country, festival interests & cluster affinities</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('RegionalDiscovery')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.goldSoft }]}>
              <Ionicons name="earth-outline" size={18} color={COLORS.gold} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Ancestral Craft Clusters</Text>
              <Text style={styles.menuSub}>Kumartuli, Santiniketan, Joynagar, Bishnupur, Jaipur</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Section: Artisan Seller Hub & Onboarding */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Artisan & MSME Seller Hub</Text>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('SellerOnboarding')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.surfaceWarm }]}>
              <Ionicons name="ribbon-outline" size={18} color={COLORS.maroon} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Artisan Onboarding & Verification</Text>
              <Text style={styles.menuSub}>Register cooperative, MSME details & postal clearance</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('SellerDashboard')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.successSoft }]}>
              <Ionicons name="storefront-outline" size={18} color={COLORS.forestGreen} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Artisan Workshop Dashboard</Text>
              <Text style={styles.menuSub}>Manage packing stages & postal dispatch queues</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('SellerUpload')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.primarySoft }]}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Upload Craft Product (ImagePicker)</Text>
              <Text style={styles.menuSub}>Test hardware photo picker & publish masterpiece</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Section: Academic Evaluator / Admin Console */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Department of Posts Console (Evaluation)</Text>

          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('AdminDashboard')}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: COLORS.goldSoft }]}>
              <Ionicons name="school-outline" size={18} color={COLORS.maroon} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>Nodal Reviewer & AI Analytics Console</Text>
              <Text style={styles.menuSub}>Approve sellers, inspect diaspora segments & export GMV</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Demo Accounts Information */}
        <View style={styles.demoBanner}>
          <Ionicons name="information-circle" size={22} color={COLORS.maroon} />
          <View style={styles.demoBannerText}>
            <Text style={styles.demoBannerTitle}>Academic Demo Accounts Available</Text>
            <Text style={styles.demoBannerDesc}>
              • Buyer: demo@bharatbazaar.com / password123{'\n'}
              • Artisan: artisan@bharatbazaar.com / password123{'\n'}
              • Evaluator: admin@bharatbazaar.com / admin123
            </Text>
          </View>
        </View>

        {/* Logout */}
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
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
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
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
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
    marginBottom: 16,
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
    marginTop: 4,
    marginBottom: 20,
  },
});
