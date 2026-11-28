import { apiRequest } from './api';

export const productService = {
  // Fetch categories
  async getCategories() {
    return await apiRequest('/products/categories');
  },

  // Fetch products with optional filtering & search
  async getProducts(params = {}) {
    const queryParams = new URLSearchParams();
    if (params.category && params.category !== 'all') {
      queryParams.append('category', params.category);
    }
    if (params.search) {
      queryParams.append('search', params.search);
    }
    if (params.featured) {
      queryParams.append('featured', '1');
    }
    if (params.trending) {
      queryParams.append('trending', '1');
    }

    const queryStr = queryParams.toString();
    const endpoint = queryStr ? `/products?${queryStr}` : '/products';
    return await apiRequest(endpoint);
  },

  // Fetch product by ID
  async getProductById(id) {
    return await apiRequest(`/products/${id}`);
  },

  // Create product (from Seller Upload screen)
  async createProduct(productData) {
    return await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  // Fetch product reviews
  async getProductReviews(id) {
    return await apiRequest(`/products/${id}/reviews`);
  },

  // Add product review
  async addProductReview(id, reviewData) {
    return await apiRequest(`/products/${id}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },
};
