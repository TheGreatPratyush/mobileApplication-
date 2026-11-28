import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import SearchBar from '../../components/SearchBar';
import CategoryCard from '../../components/CategoryCard';
import ProductCard from '../../components/ProductCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { productService } from '../../services/productService';
import { regionService } from '../../services/regionService';
import { preferenceService } from '../../services/preferenceService';
import { collectionService } from '../../services/collectionService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { getStorageItem, STORAGE_KEYS } from '../../storage/asyncStorage';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [categories, setCategories] = useState([]);
  const [regions, setRegions] = useState([]);
  const [collections, setCollections] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [destinationCountry, setDestinationCountry] = useState('United States');
  const [lastViewed, setLastViewed] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadHomeData = useCallback(async () => {
    try {
      setError(null);
      const [catRes, regRes, colRes, recRes, storedLastProduct] = await Promise.all([
        productService.getCategories(),
        regionService.getRegions(),
        collectionService.getCollections(),
        preferenceService.getRecommendations(),
        getStorageItem(STORAGE_KEYS.LAST_PRODUCT),
      ]);

      if (catRes.success) setCategories(catRes.categories || []);
      if (regRes.success) setRegions(regRes.regions || []);
      if (colRes.success) setCollections(colRes.collections || []);
      if (recRes.success) {
        setRecommendations(recRes.recommendations || []);
        if (recRes.destination_country) setDestinationCountry(recRes.destination_country);
      }
      if (storedLastProduct) setLastViewed(storedLastProduct);
    } catch (err) {
      console.error('Home load error:', err);
      setError(err.message || 'Could not fetch marketplace data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadHomeData();
    });
    return unsubscribe;
  }, [navigation, loadHomeData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHomeData();
  };

  const handleSearchSubmit = () => {
    navigation.navigate('ProductsTab', {
      screen: 'ProductList',
      params: { search: searchQuery },
    });
  };

  const handleCategorySelect = (categorySlug) => {
    navigation.navigate('ProductsTab', {
      screen: 'ProductList',
      params: { category: categorySlug },
    });
  };

  if (loading && !refreshing) {
    return <LoadingState message="Discovering regional Indian artisan treasures..." />;
  }

  if (error && !recommendations.length) {
    return <ErrorState message={error} onRetry={loadHomeData} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Header & Destination Country Switcher */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>
            Namaste, {user ? user.name.split(' ')[0] : 'Diaspora Patron'} 🙏
          </Text>
          <Text style={styles.brandTitle}>BharatBazaar</Text>
        </View>

        {/* Destination Country Pill */}
        <TouchableOpacity
          style={styles.destinationPill}
          onPress={() => navigation.navigate('BuyerPreferences')}
          activeOpacity={0.8}
        >
          <Ionicons name="airplane-outline" size={14} color={COLORS.primary} />
          <Text style={styles.destinationPillText} numberOfLines={1}>
            {destinationCountry}
          </Text>
          <Ionicons name="chevron-down" size={12} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmit={handleSearchSubmit}
          onClear={() => setSearchQuery('')}
          placeholder="Search Kumartuli idols, Banarasi sarees, Joynagar moa..."
          style={styles.searchBar}
        />

        {/* India Post Bridge Banner */}
        <View style={styles.indiaPostBanner}>
          <View style={styles.bannerIconBox}>
            <Ionicons name="mail" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.bannerTextBox}>
            <Text style={styles.bannerHeadline}>Department of Posts #99 Bridge</Text>
            <Text style={styles.bannerTagline}>
              Connecting 219 diaspora countries with verified artisans via India Post International Speed Post.
            </Text>
          </View>
        </View>

        {/* Regional Indian Artisan Clusters (Kumartuli, Santiniketan, Joynagar, Bishnupur, etc.) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Ancestral Artisan Clusters</Text>
            <Text style={styles.sectionSub}>Kumartuli, Santiniketan, Joynagar, Bishnupur & more</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('RegionalDiscovery')}>
            <Text style={styles.seeAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.regionsRow}
        >
          {regions.map((reg) => (
            <TouchableOpacity
              key={reg.id}
              style={styles.regionCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('RegionDetail', { regionId: reg.id })}
            >
              <Image source={{ uri: reg.image }} style={styles.regionImage} />
              <View style={styles.regionInfo}>
                <Text style={styles.regionState}>{reg.state}</Text>
                <Text style={styles.regionName} numberOfLines={1}>
                  {reg.name.split(',')[0]}
                </Text>
                <Text style={styles.regionCraft} numberOfLines={1}>
                  {reg.cluster_type.split('&')[0]}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Festive & Seasonal Collections Carousel */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Festive & Seasonal Heritage</Text>
            <Text style={styles.sectionSub}>Curated for diaspora autumn & winter celebrations</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('SeasonalCollections')}>
            <Text style={styles.seeAllText}>Explore</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.collectionsRow}
        >
          {collections.map((col) => (
            <TouchableOpacity
              key={col.id}
              style={styles.colCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('SeasonalCollections', { slug: col.slug })}
            >
              <Image source={{ uri: col.banner_image }} style={styles.colImage} />
              <View style={styles.colOverlay}>
                <Text style={styles.colTitle}>{col.festival_name}</Text>
                <Text style={styles.colDesc} numberOfLines={2}>
                  {col.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Intelligent Recommendations (Weighted Scoring AI Rubric) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Curated for You in {destinationCountry}</Text>
            <Text style={styles.aiBadge}>Based on your diaspora preferences & regional heritage</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('BuyerPreferences')}>
            <Text style={styles.seeAllText}>Edit Prefs</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productGrid}>
          {recommendations.slice(0, 6).map((item) => (
            <View key={item.id} style={styles.gridItem}>
              {item.recommendation_reason ? (
                <View style={styles.aiReasonBox}>
                  <Ionicons name="sparkles" size={10} color={COLORS.gold} />
                  <Text style={styles.aiReasonText} numberOfLines={1}>
                    {item.recommendation_reason}
                  </Text>
                </View>
              ) : null}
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

        {/* Categories Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore by Craft Category</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ProductsTab')}>
            <Text style={styles.seeAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              isSelected={false}
              onSelect={handleCategorySelect}
            />
          ))}
        </ScrollView>

        {/* Recently Viewed (AsyncStorage persistence check) */}
        {lastViewed ? (
          <View style={styles.lastViewedContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Viewed</Text>
              <Text style={styles.persistedBadge}>Saved locally</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.lastViewedCard}
              onPress={() => navigation.navigate('ProductDetail', { productId: lastViewed.id })}
            >
              <Image source={{ uri: lastViewed.image }} style={styles.lastViewedImage} />
              <View style={styles.lastViewedInfo}>
                <Text style={styles.lastViewedOrigin}>{lastViewed.origin}</Text>
                <Text style={styles.lastViewedTitle} numberOfLines={1}>
                  {lastViewed.title}
                </Text>
                <Text style={styles.lastViewedPrice}>₹{lastViewed.price}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: COLORS.background,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.maroon,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  destinationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
  },
  destinationPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginHorizontal: 4,
    maxWidth: 90,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  searchBar: {
    marginVertical: 12,
  },
  indiaPostBanner: {
    backgroundColor: COLORS.maroon,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bannerIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerTextBox: {
    flex: 1,
  },
  bannerHeadline: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.goldLight,
    letterSpacing: 0.3,
  },
  bannerTagline: {
    fontSize: 11,
    color: '#F0E6D2',
    marginTop: 2,
    lineHeight: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 14,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  aiBadge: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  regionsRow: {
    paddingBottom: 10,
  },
  regionCard: {
    width: 140,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  regionImage: {
    width: '100%',
    height: 80,
    backgroundColor: COLORS.surfaceWarm,
  },
  regionInfo: {
    padding: 8,
  },
  regionState: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.maroon,
    textTransform: 'uppercase',
  },
  regionName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 1,
  },
  regionCraft: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  collectionsRow: {
    paddingBottom: 12,
  },
  colCard: {
    width: 220,
    height: 100,
    borderRadius: 14,
    marginRight: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.maroon,
  },
  colImage: {
    width: '100%',
    height: '100%',
    opacity: 0.38,
  },
  colOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 12,
    justifyContent: 'center',
  },
  colTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.goldLight,
  },
  colDesc: {
    fontSize: 10,
    color: '#F0E6D2',
    marginTop: 3,
    lineHeight: 14,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 8,
  },
  aiReasonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.goldSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  aiReasonText: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.maroon,
    marginLeft: 4,
    flex: 1,
  },
  categoriesRow: {
    paddingBottom: 14,
  },
  lastViewedContainer: {
    marginBottom: 16,
  },
  persistedBadge: {
    fontSize: 11,
    color: COLORS.forestGreen,
    fontWeight: '600',
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lastViewedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lastViewedImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceWarm,
  },
  lastViewedInfo: {
    flex: 1,
    marginLeft: 12,
  },
  lastViewedOrigin: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.maroon,
    textTransform: 'uppercase',
  },
  lastViewedTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  lastViewedPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
});
