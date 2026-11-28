import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  USER: '@bharatbazaar_user',
  TOKEN: '@bharatbazaar_token',
  CART: '@bharatbazaar_cart',
  WISHLIST: '@bharatbazaar_wishlist',
  PREFERENCES: '@bharatbazaar_preferences',
  LAST_PRODUCT: '@bharatbazaar_last_product',
  RECENT_SEARCHES: '@bharatbazaar_recent_searches',
};

// Generic save with JSON.stringify
export async function saveStorageItem(key, value) {
  try {
    const stringValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, stringValue);
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to AsyncStorage:`, error);
    return false;
  }
}

// Generic get with JSON.parse
export async function getStorageItem(key, defaultValue = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error reading ${key} from AsyncStorage:`, error);
    return defaultValue;
  }
}

// Generic remove
export async function removeStorageItem(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing ${key} from AsyncStorage:`, error);
    return false;
  }
}

// Clear all app keys
export async function clearAppStorage() {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.error('Error clearing AsyncStorage:', error);
    return false;
  }
}
