import React from 'react';
import { View, Text, StyleSheet, ImageBackground, StatusBar } from 'react-native';
import { COLORS } from '../../constants/colors';
import CustomButton from '../../components/CustomButton';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=1000&q=80' }}
        style={styles.backgroundImage}
      >
        <View style={styles.overlay}>
          {/* Top Brand Header */}
          <View style={styles.header}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>GOVT OF INDIA & INDIA POST INITIATIVE</Text>
            </View>
            <Text style={styles.brandTitle}>BharatBazaar</Text>
            <Text style={styles.tagline}>
              Discover India's Craftsmanship.{'\n'}Shop from Anywhere.
            </Text>
            <Text style={styles.subTagline}>
              India Post — A Bridge for Indian Diaspora to access authentic artisan heritage.
            </Text>
          </View>

          {/* Bottom Action Card */}
          <View style={styles.card}>
            <Text style={styles.welcomePrompt}>Experience Genuine Indian Handlooms & Crafts</Text>

            <CustomButton
              title="Sign In to Your Account"
              onPress={() => navigation.navigate('Login')}
              style={styles.btn}
              size="lg"
            />

            <CustomButton
              title="Create New Account"
              variant="outline"
              onPress={() => navigation.navigate('Register')}
              style={styles.btn}
              size="lg"
            />

            <CustomButton
              title="Explore Marketplace as Guest"
              variant="gold"
              onPress={() => navigation.replace('MainTabs')}
              style={[styles.btn, styles.guestBtn]}
              size="md"
            />

            <View style={styles.demoNotice}>
              <Text style={styles.demoText}>
                Demo Account: <Text style={styles.demoBold}>demo@bharatbazaar.com</Text> / <Text style={styles.demoBold}>password123</Text>
              </Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(31, 36, 33, 0.65)',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
  },
  badge: {
    backgroundColor: 'rgba(197, 155, 39, 0.25)',
    borderColor: COLORS.gold,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 16,
  },
  badgeText: {
    color: COLORS.goldLight,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  brandTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  tagline: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.goldLight,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 24,
  },
  subTagline: {
    fontSize: 13,
    color: '#E0DCD6',
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 320,
    lineHeight: 18,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 24,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  welcomePrompt: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 18,
  },
  btn: {
    marginBottom: 12,
  },
  guestBtn: {
    marginBottom: 14,
  },
  demoNotice: {
    backgroundColor: COLORS.surfaceWarm,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  demoText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  demoBold: {
    fontWeight: '700',
    color: COLORS.maroon,
  },
});
