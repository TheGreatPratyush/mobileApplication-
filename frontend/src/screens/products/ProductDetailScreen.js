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
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { productService } from '../../services/productService';
import { chatService } from '../../services/chatService';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { saveStorageItem, STORAGE_KEYS } from '../../storage/asyncStorage';
import { formatCurrency } from '../../utils/formatters';

export default function ProductDetailScreen({ route, navigation }) {
  const { productId, product: initialProduct } = route.params || {};
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [chatStarting, setChatStarting] = useState(false);

  useEffect(() => {
    async function fetchDetail() {
      if (!productId && !initialProduct?.id) return;
      const idToFetch = productId || initialProduct.id;

      try {
        setLoading(true);
        setError(null);
        const res = await productService.getProductById(idToFetch);
        if (res.success && res.product) {
          setProduct(res.product);
          // Persist as last opened product in AsyncStorage
          await saveStorageItem(STORAGE_KEYS.LAST_PRODUCT, res.product);
        }
      } catch (err) {
        console.error('Product detail fetch error:', err);
        setError(err.message || 'Could not load product details');
      } finally {
        setLoading(false);
      }
    }

    fetchDetail();
  }, [productId, initialProduct]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, 1);
    Alert.alert(
      'Added to Cart',
      `${product.title} has been added to your shopping cart.`,
      [
        { text: 'Keep Shopping', style: 'cancel' },
        { text: 'Go to Cart', onPress: () => navigation.navigate('Cart') },
      ]
    );
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, 1);
    navigation.navigate('Cart');
  };

  const handleStartChatWithSeller = async () => {
    if (!product) return;
    setChatStarting(true);
    try {
      const res = await chatService.startConversation(product.artisan_id || 'sel-01', product.id);
      if (res.success && res.conversation) {
        navigation.navigate('Chat', {
          conversationId: res.conversation.id,
          sellerName: product.seller_name,
          productTitle: product.title,
        });
      }
    } catch (err) {
      Alert.alert('Error', 'Unable to initiate message with artisan.');
    } finally {
      setChatStarting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading artisan craft story..." />;
  }

  if (error || !product) {
    return <ErrorState message={error || 'Product not found'} onRetry={() => navigation.goBack()} />;
  }

  const isWishlisted = isInWishlist(product.id);
  const gallery = product.gallery && product.gallery.length ? product.gallery : [product.image];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title={product.origin ? `${product.origin} Craft` : 'Product Details'}
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            onPress={() => toggleWishlist(product)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={24}
              color={isWishlisted ? COLORS.primary : COLORS.textPrimary}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Product Hero Image */}
        <View style={styles.imageGalleryContainer}>
          <Image
            source={{ uri: gallery[activeImageIndex] || product.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          {product.badge ? (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{product.badge}</Text>
            </View>
          ) : null}
        </View>

        {/* Thumbnail Selector if multiple images */}
        {gallery.length > 1 ? (
          <View style={styles.thumbRow}>
            {gallery.map((imgUri, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setActiveImageIndex(idx)}
                style={[styles.thumbBox, activeImageIndex === idx && styles.thumbBoxActive]}
              >
                <Image source={{ uri: imgUri }} style={styles.thumbImage} />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Product Details Section */}
        <View style={styles.detailsCard}>
          {/* Origin & Seller */}
          <View style={styles.metaRow}>
            <View style={styles.originPill}>
              <Ionicons name="location" size={12} color={COLORS.maroon} />
              <Text style={styles.originText}>{product.origin}, {product.state}</Text>
            </View>
            <View style={styles.ratingBox}>
              <Ionicons name="star" size={13} color={COLORS.gold} />
              <Text style={styles.ratingText}>{product.rating} ({product.reviews_count} reviews)</Text>
            </View>
          </View>

          <Text style={styles.title}>{product.title}</Text>

          {/* Pricing Row */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            {product.original_price ? (
              <Text style={styles.originalPrice}>{formatCurrency(product.original_price)}</Text>
            ) : null}
            <View style={styles.speedPostBadge}>
              <Ionicons name="flash-outline" size={12} color={COLORS.forestGreen} />
              <Text style={styles.speedPostText}>India Post Delivery</Text>
            </View>
          </View>

          {/* Artisan Seller Info Box */}
          <View style={styles.sellerBox}>
            <View style={styles.sellerHeader}>
              <Ionicons name="ribbon-outline" size={20} color={COLORS.gold} />
              <View style={styles.sellerNameCol}>
                <Text style={styles.sellerName}>{product.seller_name}</Text>
                <Text style={styles.sellerCraft}>Registered GI Artisan Producer</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.chatSellerBtn}
              onPress={handleStartChatWithSeller}
              disabled={chatStarting}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.primary} />
              <Text style={styles.chatSellerBtnText}>
                {chatStarting ? 'Connecting...' : 'Chat with Artisan'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <Text style={styles.sectionHeading}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Heritage Story */}
          {product.story ? (
            <View style={styles.storyCard}>
              <Text style={styles.storyTitle}>Heritage & Craft Story</Text>
              <Text style={styles.storyText}>{product.story}</Text>
            </View>
          ) : null}

          {/* Specifications Table */}
          <Text style={styles.sectionHeading}>Artisan Specifications</Text>
          <View style={styles.specTable}>
            {product.materials ? (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Materials:</Text>
                <Text style={styles.specVal}>{product.materials}</Text>
              </View>
            ) : null}
            {product.dimensions ? (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Dimensions:</Text>
                <Text style={styles.specVal}>{product.dimensions}</Text>
              </View>
            ) : null}
            {product.care_instructions ? (
              <View style={styles.specRow}>
                <Text style={styles.specLabel}>Care:</Text>
                <Text style={styles.specVal}>{product.care_instructions}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        <CustomButton
          title="Add to Cart"
          variant="outline"
          onPress={handleAddToCart}
          style={styles.addCartBtn}
          icon={<Ionicons name="cart-outline" size={18} color={COLORS.primary} />}
        />
        <CustomButton
          title="Buy Now"
          variant="primary"
          onPress={handleBuyNow}
          style={styles.buyNowBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  imageGalleryContainer: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.surfaceWarm,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  badgeContainer: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    backgroundColor: COLORS.maroon,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  thumbRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
  },
  thumbBox: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbBoxActive: {
    borderColor: COLORS.primary,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    padding: 18,
    marginTop: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  originPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  originText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.maroon,
    marginLeft: 4,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 26,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  price: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: 14,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  speedPostBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 'auto',
  },
  speedPostText: {
    fontSize: 11,
    color: COLORS.forestGreen,
    fontWeight: '600',
    marginLeft: 4,
  },
  sellerBox: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sellerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerNameCol: {
    marginLeft: 10,
    flex: 1,
  },
  sellerName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sellerCraft: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  chatSellerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatSellerBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 14,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  storyCard: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.gold,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
  },
  storyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.maroon,
    marginBottom: 4,
  },
  storyText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  specTable: {
    marginTop: 4,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  specLabel: {
    width: 100,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  specVal: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    padding: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  addCartBtn: {
    flex: 1,
    marginRight: 8,
  },
  buyNowBtn: {
    flex: 1,
    marginLeft: 8,
  },
});
