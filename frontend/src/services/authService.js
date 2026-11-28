import { apiRequest } from './api';
import { saveStorageItem, removeStorageItem, STORAGE_KEYS } from '../storage/asyncStorage';

export const authService = {
  // Login
  async login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (data.success && data.user && data.token) {
      await saveStorageItem(STORAGE_KEYS.TOKEN, data.token);
      await saveStorageItem(STORAGE_KEYS.USER, data.user);
    }

    return data;
  },

  // Register
  async register(userData) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (data.success && data.user && data.token) {
      await saveStorageItem(STORAGE_KEYS.TOKEN, data.token);
      await saveStorageItem(STORAGE_KEYS.USER, data.user);
    }

    return data;
  },

  // Get current user profile
  async getMe() {
    return await apiRequest('/auth/me');
  },

  // Logout
  async logout() {
    await removeStorageItem(STORAGE_KEYS.TOKEN);
    await removeStorageItem(STORAGE_KEYS.USER);
    return true;
  },
};
