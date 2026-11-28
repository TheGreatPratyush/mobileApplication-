import { apiRequest } from './api';

export const preferenceService = {
  // Get current user preferences
  async getPreferences() {
    return await apiRequest('/preferences');
  },

  // Update preferences
  async updatePreferences(preferencesData) {
    return await apiRequest('/preferences', {
      method: 'PUT',
      body: JSON.stringify(preferencesData),
    });
  },

  // Get intelligent diaspora recommendations
  async getRecommendations() {
    return await apiRequest('/preferences/recommendations');
  },
};
