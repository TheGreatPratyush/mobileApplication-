import { apiRequest } from './api';

export const chatService = {
  // Get all user conversations
  async getConversations() {
    return await apiRequest('/conversations');
  },

  // Start or get conversation with seller
  async startConversation(sellerId, productId) {
    return await apiRequest('/conversations/start', {
      method: 'POST',
      body: JSON.stringify({
        seller_id: sellerId,
        product_id: productId,
      }),
    });
  },

  // Get messages for conversation
  async getMessages(conversationId) {
    return await apiRequest(`/conversations/${conversationId}/messages`);
  },

  // Send message
  async sendMessage(conversationId, text, senderName) {
    return await apiRequest(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        text,
        sender_name: senderName,
      }),
    });
  },
};
