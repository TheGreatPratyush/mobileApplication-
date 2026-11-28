import { apiRequest } from './api';

export const orderService = {
  // Create order
  async createOrder(orderPayload) {
    return await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload),
    });
  },

  // Get user orders
  async getOrders() {
    return await apiRequest('/orders');
  },

  // Get single order
  async getOrderById(id) {
    return await apiRequest(`/orders/${id}`);
  },

  // Update order status (for demonstration of lifecycle)
  async updateOrderStatus(id, status) {
    return await apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
