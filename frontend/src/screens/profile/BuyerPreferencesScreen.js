import React, { useState, useEffect } from 'react';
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
import { preferenceService } from '../../services/preferenceService';

const DIASPORA_COUNTRIES = [
  { name: 'United States', flag: '🇺🇸' },
  { name: 'United Kingdom', flag: '🇬🇧' },
  { name: 'Canada', flag: '🇨🇦' },
  { name: 'Australia', flag: '🇦🇺' },
  { name: 'United Arab Emirates', flag: '🇦🇪' },
  { name: 'Singapore', flag: '🇸🇬' },
  { name: 'Germany', flag: '🇩🇪' },
  { name: 'India', flag: '🇮🇳' },
];

const FESTIVALS = [
  { key: 'durga-puja', label: 'Durga Puja', icon: 'sparkles' },
  { key: 'diwali', label: 'Deepawali', icon: 'flame' },
  { key: 'puja-essentials', label: 'Daily Mandir Puja', icon: 'flower' },
  { key: 'wedding-season', label: 'Wedding & Bridal Attire', icon: 'heart' },
];

const REGIONS = [
  { slug: 'kumartuli', name: 'Kumartuli, WB (Clay & Puja Samagri)' },
  { slug: 'santiniketan', name: 'Santiniketan, WB (Leather & Kantha)' },
  { slug: 'joynagar', name: 'Joynagar, WB (GI Moya & Nolen Gur)' },
  { slug: 'bishnupur', name: 'Bishnupur, WB (Terracotta & Baluchari)' },
  { slug: 'jaipur', name: 'Jaipur, Rajasthan (Blue Pottery & Kundan)' },
  { slug: 'varanasi', name: 'Varanasi, UP (Banarasi Zari Handlooms)' },
];

const CATEGORIES = [
  { slug: 'puja-samagri', name: 'Puja Samagri & Idols' },
  { slug: 'handicrafts', name: 'Indian Handicrafts' },
  { slug: 'textiles', name: 'Traditional Handloom Sarees' },
  { slug: 'regional-food', name: 'Regional Sweets & GI Food' },
  { slug: 'pottery', name: 'Pottery & Terracotta' },
  { slug: 'jewellery', name: 'Traditional Jewellery' },
];

export default function BuyerPreferencesScreen({ navigation }) {
  const [country, setCountry] = useState('United States');
  const [selectedFestivals, setSelectedFestivals] = useState(['durga-puja', 'diwali']);
  const [selectedRegions, setSelectedRegions] = useState(['kumartuli', 'santiniketan', 'joynagar']);
  const [selectedCategories, setSelectedCategories] = useState(['puja-samagri', 'handicrafts']);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadPrefs() {
      try {
        const res = await preferenceService.getPreferences();
        if (res.success && res.preferences) {
          setCountry(res.preferences.destination_country || 'United States');
          if (res.preferences.festival_interests) setSelectedFestivals(res.preferences.festival_interests);
          if (res.preferences.preferred_regions) setSelectedRegions(res.preferences.preferred_regions);
          if (res.preferences.preferred_categories) setSelectedCategories(res.preferences.preferred_categories);
        }
      } catch (err) {
        console.warn('Failed to load user preferences:', err);
      }
    }
    loadPrefs();
  }, []);

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await preferenceService.updatePreferences({
        destination_country: country,
        festival_interests: selectedFestivals,
        preferred_regions: selectedRegions,
        preferred_categories: selectedCategories,
        wedding_interests: selectedFestivals.includes('wedding-season') ? 1 : 0,
      });

      if (res.success) {
        Alert.alert(
          'Preferences Saved 🎉',
          'Your personalized Indian cultural preferences and destination country have been updated. Marketplace recommendations will now adapt to your profile!',
          [{ text: 'Explore Recommendations', onPress: () => navigation.goBack() }]
        );
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not save preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <CustomHeader
        title="Diaspora Preferences"
        subtitle="Department of Posts #99 Cultural Personalization"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Country of Residence Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="airplane" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Country of Residence (Postal Destination)</Text>
          </View>
          <Text style={styles.cardSub}>
            Allows BharatBazaar and India Post to calculate accurate international EMS shipping estimates.
          </Text>

          <View style={styles.countryGrid}>
            {DIASPORA_COUNTRIES.map((c) => {
              const isSelected = country === c.name;
              return (
                <TouchableOpacity
                  key={c.name}
                  style={[styles.countryPill, isSelected && styles.countryPillSelected]}
                  onPress={() => setCountry(c.name)}
                >
                  <Text style={styles.flagText}>{c.flag}</Text>
                  <Text style={[styles.countryText, isSelected && styles.countryTextSelected]}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Festival & Cultural Traditions */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="sparkles" size={18} color={COLORS.maroon} />
            <Text style={styles.cardTitle}>Cultural & Festival Interests</Text>
          </View>
          <Text style={styles.cardSub}>
            Select the cultural festivals and traditions you celebrate abroad:
          </Text>

          <View style={styles.pillRow}>
            {FESTIVALS.map((f) => {
              const isSelected = selectedFestivals.includes(f.key);
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.pill, isSelected && styles.pillSelected]}
                  onPress={() => toggleItem(selectedFestivals, setSelectedFestivals, f.key)}
                >
                  <Ionicons
                    name={f.icon}
                    size={14}
                    color={isSelected ? '#FFFFFF' : COLORS.maroon}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Preferred Regional Clusters */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={18} color={COLORS.gold} />
            <Text style={styles.cardTitle}>Preferred Indian Craft Clusters</Text>
          </View>
          <Text style={styles.cardSub}>
            Connect with your ancestral homeland crafts across West Bengal and India:
          </Text>

          {REGIONS.map((r) => {
            const isSelected = selectedRegions.includes(r.slug);
            return (
              <TouchableOpacity
                key={r.slug}
                style={[styles.checkRow, isSelected && styles.checkRowSelected]}
                onPress={() => toggleItem(selectedRegions, setSelectedRegions, r.slug)}
              >
                <Ionicons
                  name={isSelected ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={isSelected ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={[styles.checkLabel, isSelected && styles.checkLabelSelected]}>
                  {r.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Product Categories */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="grid" size={18} color={COLORS.forestGreen} />
            <Text style={styles.cardTitle}>Favorite Craft Categories</Text>
          </View>

          <View style={styles.pillRow}>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategories.includes(cat.slug);
              return (
                <TouchableOpacity
                  key={cat.slug}
                  style={[styles.pill, isSelected && styles.pillSelected]}
                  onPress={() => toggleItem(selectedCategories, setSelectedCategories, cat.slug)}
                >
                  <Text style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Save Preferences Button */}
        <CustomButton
          title="Save Cultural Preferences"
          onPress={handleSave}
          loading={saving}
          size="lg"
          style={styles.saveBtn}
        />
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  cardSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 16,
  },
  countryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  countryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countryPillSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  flagText: {
    fontSize: 14,
    marginRight: 6,
  },
  countryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  countryTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  checkRowSelected: {
    backgroundColor: COLORS.surfaceWarm,
  },
  checkLabel: {
    fontSize: 12,
    color: COLORS.textPrimary,
    marginLeft: 10,
    flex: 1,
  },
  checkLabelSelected: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  saveBtn: {
    marginTop: 8,
  },
});
