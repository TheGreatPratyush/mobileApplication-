import { apiRequest } from './api';

export const shippingService = {
  // Estimate international postage tariff
  async getEstimate(destinationCountry, weightGrams = 600, itemCount = 1, isFragile = false) {
    return await apiRequest('/shipping/estimate', {
      method: 'POST',
      body: JSON.stringify({
        destinationCountry,
        weightGrams,
        itemCount,
        isFragile,
      }),
    });
  },

  // Get list of 219 supported countries & rate configurations
  async getSupportedCountries() {
    return await apiRequest('/shipping/countries');
  },
};
