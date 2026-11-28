import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import ProductCard from '../../components/ProductCard';
import LoadingState from '../../components/LoadingState';
import { collectionService } from '../../services/collectionService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function SeasonalCollectionsScreen({ route, navigation }) {
  const initialSlug = route.params?.slug || 'durga-puja';

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [collections, setCollections] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [activeCollection, setActiveCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch collections
  useEffect(() => {
    async function loadCollections() {
      try {
        const res = await collectionService.getCollections();
        if (res.success && res.collections) {
          setCollections(res.collections);
        }
      } catch (err) {
        console.warn('Error loading collections:', err);
      }
    }
    loadCollections();
  }, []);

  // Fetch products for selected collection
  useEffect(() => {
    async function loadCollectionProducts() {
      try {
        setLoading(true);
        const res = await collectionService.getCollectionProducts(selectedSlug);
        if (res.success) {
          setActiveCollection(res.collection);
          setProducts(res.products || []);
        }
      } catch (err) {
        console.error('Error fetching collection products:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCollectionProducts();
  }, [selectedSlug]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Festive & Seasonal Heritage"
        subtitle="Curated for Global Diaspora Celebrations"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Collection Selector Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}
        >
          {collections.map((c) => {
            const isSelected = selectedSlug === c.slug;
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.tabPill, isSelected && styles.tabPillActive]}
                onPress={() => setSelectedSlug(c.slug)}
              >
                <Ionicons
                  name={c.icon || 'sparkles'}
                  size={14}
                  color={isSelected ? '#FFFFFF' : COLORS.maroon}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>
                  {c.festival_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Hero Banner for active collection */}
        {activeCollection ? (
          <View style={styles.bannerCard}>
            <Image source={{ uri: activeCollection.banner_image }} style={styles.bannerImage} />
            <View style={styles.bannerOverlay}>
              <Text style={styles.bannerTitle}>{activeCollection.title}</Text>
              <Text style={styles.bannerDesc}>{activeCollection.description}</Text>
            </View>
          </View>
        ) : null}

        {/* Products in this Festive Collection */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Authentic Festive Samagri & Attire</Text>
          <Text style={styles.countText}>{products.length} Products</Text>
        </View>

        {loading ? (
          <LoadingState message="Loading festival curation..." />
        ) : (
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
    paddingBottom: 40,
  },
  tabRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  bannerCard: {
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 150,
    position: 'relative',
    backgroundColor: COLORS.maroon,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'center',
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.goldLight,
  },
  bannerDesc: {
    fontSize: 12,
    color: '#F0E6D2',
    marginTop: 6,
    lineHeight: 17,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  countText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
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
