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

  // Get single order with shipment details
  async getOrderById(id) {
    return await apiRequest(`/orders/${id}`);
  },

  // Update order status
  async updateOrderStatus(id, status) {
    return await apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Advance international shipment stage (9 stages)
  async updateShipmentStage(id, stage, location, description) {
    return await apiRequest(`/orders/${id}/shipment/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ stage, location, description }),
    });
  },
};
