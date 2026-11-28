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
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { getStorageItem, STORAGE_KEYS } from '../../storage/asyncStorage';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [lastViewed, setLastViewed] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadHomeData = useCallback(async () => {
    try {
      setError(null);
      const [catRes, featRes, trendRes, storedLastProduct] = await Promise.all([
        productService.getCategories(),
        productService.getProducts({ featured: true }),
        productService.getProducts({ trending: true }),
        getStorageItem(STORAGE_KEYS.LAST_PRODUCT),
      ]);

      if (catRes.success) setCategories(catRes.categories || []);
      if (featRes.success) setFeaturedProducts(featRes.products || []);
      if (trendRes.success) setTrendingProducts(trendRes.products || []);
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
  }, [loadHomeData]);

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
    return <LoadingState message="Discovering regional artisan treasures..." />;
  }

  if (error && !featuredProducts.length) {
    return <ErrorState message={error} onRetry={loadHomeData} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Header */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>
            Namaste, {user ? user.name.split(' ')[0] : 'Patron'} 🙏
          </Text>
          <Text style={styles.brandTitle}>BharatBazaar</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.iconCircle}
            onPress={() => navigation.navigate('SellerUpload')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="camera-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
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
          style={styles.searchBar}
        />

        {/* India Post Bridge Banner */}
        <View style={styles.indiaPostBanner}>
          <View style={styles.bannerIconBox}>
            <Ionicons name="mail" size={24} color="#FFFFFF" />
          </View>
          <View style={styles.bannerTextBox}>
            <Text style={styles.bannerHeadline}>India Post — Direct to Diaspora</Text>
            <Text style={styles.bannerTagline}>
              Authentic GI-tagged crafts shipped with Speed Post from 500+ artisan clusters.
            </Text>
          </View>
        </View>

        {/* Categories Horizontal Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Craft Categories</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductsTab')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.seeAllText}>Explore All</Text>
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
              isSelected={selectedCategory === cat.slug}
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

        {/* Featured Heritage Crafts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Masterpieces</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ProductsTab')}>
            <Text style={styles.seeAllText}>View More</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productGrid}>
          {featuredProducts.slice(0, 4).map((item) => (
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

        {/* Trending Crafts */}
        <View style={[styles.sectionHeader, { marginTop: 10 }]}>
          <Text style={styles.sectionTitle}>Trending Across Diaspora</Text>
        </View>

        <View style={styles.productGrid}>
          {trendingProducts.slice(0, 4).map((item) => (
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
  headerRightActions: {
    flexDirection: 'row',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 18,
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
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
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
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
  },
});
