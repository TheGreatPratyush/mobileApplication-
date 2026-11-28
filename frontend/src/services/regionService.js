import { apiRequest } from './api';

export const regionService = {
  // Get all regional clusters
  async getRegions() {
    return await apiRequest('/regions');
  },

  // Get single region details with artisans
  async getRegionById(id) {
    return await apiRequest(`/regions/${id}`);
  },

  // Get products for a specific region
  async getRegionProducts(id) {
    return await apiRequest(`/regions/${id}/products`);
  },
};
