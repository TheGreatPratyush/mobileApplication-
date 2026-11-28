import { apiRequest } from './api';

export const sellerService = {
  // Submit seller onboarding application
  async onboardSeller(sellerData) {
    return await apiRequest('/sellers/onboard', {
      method: 'POST',
      body: JSON.stringify(sellerData),
    });
  },

  // Check verification status
  async getSellerStatus() {
    return await apiRequest('/sellers/status');
  },

  // Get seller dashboard analytics & orders
  async getSellerDashboard() {
    return await apiRequest('/sellers/dashboard');
  },
};
