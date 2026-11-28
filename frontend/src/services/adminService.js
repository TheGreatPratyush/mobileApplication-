import { apiRequest } from './api';

export const adminService = {
  // Get pending seller applications
  async getPendingSellers() {
    return await apiRequest('/admin/sellers/pending');
  },

  // Review seller (approve/reject)
  async verifySeller(id, status, reviewer_notes) {
    return await apiRequest(`/admin/sellers/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewer_notes }),
    });
  },

  // Get diaspora buyer segments
  async getBuyerSegments() {
    return await apiRequest('/admin/segments');
  },
};
