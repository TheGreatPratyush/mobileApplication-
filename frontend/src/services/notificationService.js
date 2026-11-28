import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification presentation when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  // Request user permissions
  async requestPermissions() {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Notification permissions not granted');
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('bharatbazaar-default', {
          name: 'BharatBazaar Updates',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#C84B31',
        });
      }

      return true;
    } catch (error) {
      console.warn('Error requesting notification permissions:', error);
      return false;
    }
  },

  // Send local notification
  async sendLocalNotification(title, body, data = {}) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger: null, // deliver immediately
      });
      return notificationId;
    } catch (error) {
      console.warn('Error scheduling local notification:', error);
      return null;
    }
  },

  // Order Confirmed Notification
  async notifyOrderConfirmed(order) {
    return await this.sendLocalNotification(
      '🎉 Order Confirmed! — BharatBazaar',
      `Order #${order.id} has been received. Your artisan items are being hand-packed.`,
      { screen: 'OrderTracking', orderId: order.id }
    );
  },

  // Order Shipped Notification
  async notifyOrderShipped(order) {
    return await this.sendLocalNotification(
      '📦 Dispatched with India Post Speed Post',
      `Order #${order.id} is on the way! Tracking: ${order.tracking_number || 'IP883920194IN'}`,
      { screen: 'OrderTracking', orderId: order.id }
    );
  },

  // Order Delivered Notification
  async notifyOrderDelivered(order) {
    return await this.sendLocalNotification(
      '✨ Order Delivered!',
      `Order #${order.id} was delivered. Enjoy your authentic Indian craftsmanship!`,
      { screen: 'OrderTracking', orderId: order.id }
    );
  },

  // New Message Notification
  async notifyNewMessage(senderName, messageText, conversationId) {
    return await this.sendLocalNotification(
      `💬 Message from ${senderName}`,
      messageText,
      { screen: 'Chat', conversationId }
    );
  },
};
