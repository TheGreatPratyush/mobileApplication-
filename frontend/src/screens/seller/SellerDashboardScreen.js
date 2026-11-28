import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import CustomButton from '../../components/CustomButton';
import LoadingState from '../../components/LoadingState';
import { sellerService } from '../../services/sellerService';
import { orderService } from '../../services/orderService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function SellerDashboardScreen({ navigation }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await sellerService.getSellerDashboard();
      if (res.success) {
        setDashboardData(res);
      }
    } catch (err) {
      console.warn('Error loading seller dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const handleAdvanceDispatch = async (orderId, nextStage) => {
    try {
      const res = await orderService.updateShipmentStage(
        orderId,
        nextStage,
        'Artisan Dispatch Facility',
        `Artisan packed and prepared for ${nextStage}.`
      );
      if (res.success) {
        Alert.alert('Consignment Updated', `Order ${orderId} moved to stage: ${nextStage}`);
        fetchDashboard();
      }
    } catch (err) {
      Alert.alert('Update Failed', err.message || 'Could not update dispatch stage');
    }
  };

  if (loading) {
    return <LoadingState message="Loading artisan workshop dashboard..." />;
  }

  const { seller, stats, products = [], orders = [] } = dashboardData || {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title={seller?.name || 'Artisan Workshop'}
        subtitle={`${seller?.craft || 'Handicrafts'} • ${seller?.region || 'India'}`}
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            onPress={() => navigation.navigate('SellerUpload')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="add-circle" size={26} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Verification Status Banner */}
        <View style={styles.verifiedCard}>
          <Ionicons name="shield-checkmark" size={22} color={COLORS.forestGreen} />
          <View style={styles.verifiedTextCol}>
            <Text style={styles.verifiedTitle}>Department of Posts Verified Producer</Text>
            <Text style={styles.verifiedDesc}>
              MSME Reg: {seller?.msme_number || 'UDYAM-WB-10-0019283'} • Authorized for International Speed Post Export
            </Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{stats?.total_products || 0}</Text>
            <Text style={styles.statLabel}>Creations Listed</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNum}>{stats?.total_orders || 0}</Text>
            <Text style={styles.statLabel}>Export Orders</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={[styles.statNum, { color: COLORS.forestGreen }]}>
              {stats?.active_dispatches || 0}
            </Text>
            <Text style={styles.statLabel}>In Packing/Transit</Text>
          </View>
        </View>

        {/* Action Button: Upload New Product */}
        <CustomButton
          title="Upload New Craft Creation (ImagePicker)"
          onPress={() => navigation.navigate('SellerUpload')}
          size="md"
          icon={<Ionicons name="camera-outline" size={18} color="#FFFFFF" />}
          style={styles.uploadBtn}
        />

        {/* Export Dispatches Queue */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>International Dispatch Queue</Text>
          <Text style={styles.badge}>{orders.length} Consignments</Text>
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No pending diaspora dispatches right now.</Text>
          </View>
        ) : (
          orders.map((ord) => (
            <View key={ord.id} style={styles.orderCard}>
              <View style={styles.orderTop}>
                <View>
                  <Text style={styles.orderTitle} numberOfLines={1}>
                    {ord.title}
                  </Text>
                  <Text style={styles.orderMeta}>
                    Qty: {ord.quantity} • To: {ord.destination_country || 'United States'}
                  </Text>
                </View>
                <Text style={styles.orderPrice}>{formatCurrency(ord.price * ord.quantity)}</Text>
              </View>

              <Text style={styles.trackingNumber}>
                India Post EMS: <Text style={{ fontWeight: '700' }}>{ord.tracking_number}</Text>
              </Text>

              {/* Artisan Postal Preparation Actions */}
              <View style={styles.dispatchActionsRow}>
                <TouchableOpacity
                  style={styles.stageBtn}
                  onPress={() => handleAdvanceDispatch(ord.order_id, 'Product Packed')}
                >
                  <Text style={styles.stageBtnText}>Mark Packed</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.stageBtn, { backgroundColor: COLORS.maroon }]}
                  onPress={() => handleAdvanceDispatch(ord.order_id, 'Ready for Postal Dispatch')}
                >
                  <Text style={styles.stageBtnText}>Hand to Post Office</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* Current Listed Products */}
        <View style={[styles.sectionHeader, { marginTop: 16 }]}>
          <Text style={styles.sectionTitle}>Your Listed Masterpieces</Text>
        </View>

        {products.map((prod) => (
          <TouchableOpacity
            key={prod.id}
            style={styles.prodRow}
            onPress={() => navigation.navigate('ProductDetail', { productId: prod.id })}
          >
            <Image source={{ uri: prod.image }} style={styles.prodImage} />
            <View style={styles.prodInfo}>
              <Text style={styles.prodTitle} numberOfLines={1}>
                {prod.title}
              </Text>
              <Text style={styles.prodCategory}>{prod.category} • Weight: {prod.weight_grams || 600}g</Text>
              <Text style={styles.prodPrice}>{formatCurrency(prod.price)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}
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
  verifiedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successSoft,
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  verifiedTextCol: {
    flex: 1,
    marginLeft: 10,
  },
  verifiedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forestGreen,
  },
  verifiedDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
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
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  uploadBtn: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    maxWidth: 220,
  },
  orderMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  orderPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  trackingNumber: {
    fontSize: 11,
    color: COLORS.maroon,
    marginTop: 6,
  },
  dispatchActionsRow: {
    flexDirection: 'row',
    marginTop: 10,
  },
  stageBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  stageBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  prodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prodImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceWarm,
    marginRight: 10,
  },
  prodInfo: {
    flex: 1,
  },
  prodTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  prodCategory: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  prodPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
});
