import React, { createContext, useEffect, useRef, useContext } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationService } from '../services/notificationService';

const NotificationContext = createContext();

export function NotificationProvider({ children, navigationRef }) {
  const responseListener = useRef();

  useEffect(() => {
    // Request permission on startup
    notificationService.requestPermissions();

    // Listener for when user taps on a notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        try {
          const data = response?.notification?.request?.content?.data;
          if (data && navigationRef?.current) {
            if (data.screen === 'OrderTracking' && data.orderId) {
              navigationRef.current.navigate('OrderTracking', { orderId: data.orderId });
            } else if (data.screen === 'Chat' && data.conversationId) {
              navigationRef.current.navigate('Chat', { conversationId: data.conversationId });
            }
          }
        } catch (error) {
          console.error('Notification navigation error:', error);
        }
      }
    );

    return () => {
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, [navigationRef]);

  return (
    <NotificationContext.Provider value={{ notificationService }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
