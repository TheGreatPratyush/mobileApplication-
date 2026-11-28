import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import CustomHeader from '../../components/CustomHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { regionService } from '../../services/regionService';

export default function RegionalDiscoveryScreen({ navigation }) {
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchRegions = async () => {
    try {
      setError(null);
      const res = await regionService.getRegions();
      if (res.success && res.regions) {
        setRegions(res.regions);
      }
    } catch (err) {
      console.error('Error fetching regional clusters:', err);
      setError('Could not connect to regional artisan registry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRegions();
  };

  const renderRegionCard = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={() => navigation.navigate('RegionDetail', { regionId: item.id })}
    >
      <Image source={{ uri: item.hero_image || item.image }} style={styles.cardImage} />

      {/* State & Cluster Type Tag */}
      <View style={styles.tagRow}>
        <View style={styles.stateTag}>
          <Ionicons name="location" size={11} color="#FFFFFF" />
          <Text style={styles.stateTagText}>{item.state}</Text>
        </View>
        <View style={styles.artisanCountBadge}>
          <Ionicons name="people" size={11} color={COLORS.maroon} />
          <Text style={styles.artisanCountText}>{item.artisan_count}+ Artisans</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.clusterTitle}>{item.name}</Text>
        <Text style={styles.clusterType}>{item.cluster_type}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.specialityBox}>
          <Text style={styles.specLabel}>Specialities: </Text>
          <Text style={styles.specText} numberOfLines={1}>
            {item.specialities}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.productCount}>{item.product_count} Listed Creations</Text>
          <View style={styles.exploreLink}>
            <Text style={styles.exploreLinkText}>Explore Cluster</Text>
            <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Regional Artisan Clusters"
        subtitle="Department of Posts #99 Heritage Network"
        onBack={() => navigation.goBack()}
      />

      {loading && !refreshing ? (
        <LoadingState message="Discovering regional Indian artisan clusters..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRegions} />
      ) : (
        <FlatList
          data={regions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={renderRegionCard}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
          }
          ListHeaderComponent={
            <View style={styles.headerBanner}>
              <View style={styles.bannerIconBox}>
                <Ionicons name="earth" size={24} color={COLORS.gold} />
              </View>
              <View style={styles.bannerTextBox}>
                <Text style={styles.bannerTitle}>Direct From Ancestral Clusters</Text>
                <Text style={styles.bannerSub}>
                  Connecting the global diaspora with authentic artisan hubs — Kumartuli, Santiniketan, Joynagar, Bishnupur, and across India.
                </Text>
              </View>
            </View>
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
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  headerBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.maroon,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    alignItems: 'center',
  },
  bannerIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerTextBox: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.goldLight,
  },
  bannerSub: {
    fontSize: 11,
    color: '#F0E6D2',
    marginTop: 2,
    lineHeight: 15,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 150,
    backgroundColor: COLORS.surfaceWarm,
  },
  tagRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stateTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(107, 23, 36, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stateTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  artisanCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  artisanCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.maroon,
    marginLeft: 4,
  },
  cardContent: {
    padding: 14,
  },
  clusterTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  clusterType: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
    marginBottom: 6,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  specialityBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceWarm,
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  specLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.maroon,
  },
  specText: {
    fontSize: 11,
    color: COLORS.textPrimary,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  productCount: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  exploreLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exploreLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 4,
  },
});
