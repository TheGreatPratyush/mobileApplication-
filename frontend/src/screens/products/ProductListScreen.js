import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import SearchBar from '../../components/SearchBar';
import CategoryCard from '../../components/CategoryCard';
import ProductCard from '../../components/ProductCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import { productService } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductListScreen({ route, navigation }) {
  const initialCategory = route.params?.category || 'all';
  const initialSearch = route.params?.search || '';

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Sync route params when navigated from other tabs
  useEffect(() => {
    if (route.params?.category) {
      setSelectedCategory(route.params.category);
    }
    if (route.params?.search !== undefined) {
      setSearchQuery(route.params.search);
    }
  }, [route.params]);

  // Load Categories once
  useEffect(() => {
    async function fetchCats() {
      try {
        const res = await productService.getCategories();
        if (res.success && res.categories) {
          setCategories([{ id: 'cat-all', name: 'All Crafts', slug: 'all', icon: 'grid-outline' }, ...res.categories]);
        }
      } catch (err) {
        console.warn('Error fetching categories:', err);
      }
    }
    fetchCats();
  }, []);

  // Fetch products based on category and search
  const loadProducts = useCallback(async () => {
    try {
      setError(null);
      const params = {};
      if (selectedCategory && selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      if (searchQuery && searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const res = await productService.getProducts(params);
      if (res.success) {
        setProducts(res.products || []);
      }
    } catch (err) {
      console.error('Fetch products error:', err);
      setError(err.message || 'Could not load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    setLoading(true);
    loadProducts();
  }, [loadProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const renderProductItem = ({ item }) => (
    <View style={styles.gridColumn}>
      <ProductCard
        product={item}
        onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        onAddToCart={() => addToCart(item, 1)}
        onToggleWishlist={() => toggleWishlist(item)}
        isWishlisted={isInWishlist(item.id)}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Artisan Marketplace"
        subtitle={`${products.length} verified authentic creations`}
      />

      <View style={styles.filterSection}>
        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmit={loadProducts}
          onClear={() => setSearchQuery('')}
          style={styles.searchBar}
        />

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              isSelected={selectedCategory === cat.slug}
              onSelect={(slug) => setSelectedCategory(slug)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Main Content Area */}
      {loading && !refreshing ? (
        <LoadingState message="Fetching GI-certified crafts..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProducts} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          renderItem={renderProductItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No crafts match your filter"
              message="Try searching for another craft, saree, or clearing category filters."
              actionTitle="Show All Crafts"
              onAction={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterSection: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    marginVertical: 8,
  },
  categoryScroll: {
    paddingVertical: 4,
  },
  listContent: {
    padding: 12,
    paddingBottom: 30,
  },
  gridColumn: {
    flex: 0.5,
    paddingHorizontal: 4,
  },
});
