import { apiRequest } from './api';

export const collectionService = {
  // Get all seasonal and festival collections
  async getCollections() {
    return await apiRequest('/collections');
  },

  // Get products in a specific collection
  async getCollectionProducts(slug) {
    return await apiRequest(`/collections/${slug}/products`);
  },
};
