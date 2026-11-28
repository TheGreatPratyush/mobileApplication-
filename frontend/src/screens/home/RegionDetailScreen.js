import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import ProductCard from '../../components/ProductCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { regionService } from '../../services/regionService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function RegionDetailScreen({ route, navigation }) {
  const { regionId } = route.params || { regionId: 'reg-wb-01' };

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [region, setRegion] = useState(null);
  const [artisans, setArtisans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchRegionData() {
      try {
        setLoading(true);
        setError(null);
        const [regRes, prodRes] = await Promise.all([
          regionService.getRegionById(regionId),
          regionService.getRegionProducts(regionId),
        ]);

        if (regRes.success && regRes.region) {
          setRegion(regRes.region);
          setArtisans(regRes.artisans || []);
        }
        if (prodRes.success && prodRes.products) {
          setProducts(prodRes.products);
        }
      } catch (err) {
        console.error('Region detail load error:', err);
        setError('Could not load regional cluster details');
      } finally {
        setLoading(false);
      }
    }

    fetchRegionData();
  }, [regionId]);

  if (loading) {
    return <LoadingState message="Connecting with regional artisan cluster..." />;
  }

  if (error || !region) {
    return <ErrorState message={error || 'Region not found'} onRetry={() => navigation.goBack()} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title={region.name}
        subtitle={`${region.state} • ${region.cluster_type}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Image & State Pill */}
        <View style={styles.heroContainer}>
          <Image source={{ uri: region.hero_image || region.image }} style={styles.heroImage} />
          <View style={styles.heroBadge}>
            <Ionicons name="ribbon" size={12} color="#FFFFFF" />
            <Text style={styles.heroBadgeText}>GI Registered Heritage Cluster</Text>
          </View>
        </View>

        {/* Cluster Cultural Heritage Story */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Historical Heritage</Text>
          <Text style={styles.heritageText}>{region.cultural_heritage || region.description}</Text>

          <View style={styles.clusterStatsRow}>
            <View style={styles.statBox}>
              <Ionicons name="people-outline" size={18} color={COLORS.maroon} />
              <Text style={styles.statNum}>{region.artisan_count}+</Text>
              <Text style={styles.statLabel}>Artisans</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="gift-outline" size={18} color={COLORS.primary} />
              <Text style={styles.statNum}>{products.length}</Text>
              <Text style={styles.statLabel}>Export Items</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="airplane-outline" size={18} color={COLORS.forestGreen} />
              <Text style={styles.statNum}>219</Text>
              <Text style={styles.statLabel}>Countries</Text>
            </View>
          </View>
        </View>

        {/* Registered Artisan Cooperatives */}
        {artisans.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>Registered Artisan Cooperatives</Text>
            {artisans.map((artisan) => (
              <View key={artisan.id} style={styles.artisanItem}>
                <Image source={{ uri: artisan.avatar }} style={styles.artisanAvatar} />
                <View style={styles.artisanInfo}>
                  <Text style={styles.artisanName}>{artisan.name}</Text>
                  <Text style={styles.artisanCraft}>{artisan.craft}</Text>
                  {artisan.msme_number ? (
                    <Text style={styles.artisanMsme}>MSME: {artisan.msme_number}</Text>
                  ) : null}
                </View>
                <View style={styles.verifiedPill}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.forestGreen} />
                  <Text style={styles.verifiedPillText}>Verified</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Products from this Cluster */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Cluster Creations for Diaspora</Text>
          <Text style={styles.productCountBadge}>{products.length} Items</Text>
        </View>

        <View style={styles.productGrid}>
          {products.map((item) => (
            <View key={item.id} style={styles.gridItem}>
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
                onAddToCart={() => addToCart(item, 1)}
                onToggleWishlist={() => toggleWishlist(item)}
                isWishlisted={isInWishlist(item.id)}
              />
            </View>
          ))}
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
    paddingBottom: 40,
  },
  heroContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: COLORS.surfaceWarm,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroBadge: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.maroon,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  heritageText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  clusterStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  artisanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  artisanAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceWarm,
    marginRight: 10,
  },
  artisanInfo: {
    flex: 1,
  },
  artisanName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  artisanCraft: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  artisanMsme: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: '600',
    marginTop: 2,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forestGreen,
    marginLeft: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  productCountBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  gridItem: {
    width: '48%',
  },
});
