import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import MainTabNavigator from './MainTabNavigator';
import ProductDetailScreen from '../screens/products/ProductDetailScreen';
import CartScreen from '../screens/cart/CartScreen';
import CheckoutScreen from '../screens/checkout/CheckoutScreen';
import OrderTrackingScreen from '../screens/orders/OrderTrackingScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import SellerUploadScreen from '../screens/seller/SellerUploadScreen';
import RegionalDiscoveryScreen from '../screens/home/RegionalDiscoveryScreen';
import RegionDetailScreen from '../screens/home/RegionDetailScreen';
import SeasonalCollectionsScreen from '../screens/home/SeasonalCollectionsScreen';
import BuyerPreferencesScreen from '../screens/profile/BuyerPreferencesScreen';
import SellerOnboardingScreen from '../screens/seller/SellerOnboardingScreen';
import SellerDashboardScreen from '../screens/seller/SellerDashboardScreen';
import AdminDashboardScreen from '../screens/profile/AdminDashboardScreen';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/LoadingState';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState message="Connecting to BharatBazaar..." />;
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? 'MainTabs' : 'Welcome'}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {/* Auth Screens */}
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />

      {/* Main Tab Navigator */}
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />

      {/* Stack Modals and Feature Screens */}
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="OrderTracking"
        component={OrderTrackingScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="SellerUpload"
        component={SellerUploadScreen}
        options={{ animation: 'slide_from_bottom' }}
      />

      {/* Problem Statement #99 Extended Screens */}
      <Stack.Screen
        name="RegionalDiscovery"
        component={RegionalDiscoveryScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="RegionDetail"
        component={RegionDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="SeasonalCollections"
        component={SeasonalCollectionsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="BuyerPreferences"
        component={BuyerPreferencesScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="SellerOnboarding"
        component={SellerOnboardingScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="SellerDashboard"
        component={SellerDashboardScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
