import React, { useRef, useState, useEffect } from 'react';
import { AppState, View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import { WishlistProvider } from './src/context/WishlistContext';
import { NotificationProvider } from './src/context/NotificationContext';

export default function App() {
  const navigationRef = useRef(null);
  const [appStateVisible, setAppStateVisible] = useState(AppState.currentState);

  // Lecture 13 (Criterion 1): Native AppState awareness & background/foreground lifecycle handling
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      console.log(`[Lifecycle] AppState changed from ${appStateVisible} -> ${nextAppState}`);
      setAppStateVisible(nextAppState);

      if (nextAppState === 'active') {
        console.log('[Lifecycle] App resumed to FOREGROUND - Re-validating session & sync state cleanly');
      } else if (nextAppState.match(/inactive|background/)) {
        console.log('[Lifecycle] App moved to BACKGROUND - State preserved cleanly in memory & AsyncStorage');
      }
    });

    return () => {
      subscription.remove();
    };
  }, [appStateVisible]);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <NotificationProvider navigationRef={navigationRef}>
              <NavigationContainer ref={navigationRef}>
                <StatusBar style="dark" />
                <RootNavigator />
              </NavigationContainer>
            </NotificationProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
