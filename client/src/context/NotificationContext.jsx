import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const NotificationContext = createContext(null);

const NOTIFY_EVENT = 'docify:notify';

/**
 * Emit a notification from anywhere in the app (including services).
 * Notifications are strictly in-memory and clear automatically on page refresh.
 */
export const emitNotification = ({ message, badge = 'Info', type = 'info' }) => {
  if (typeof window !== 'undefined' && message) {
    window.dispatchEvent(
      new CustomEvent(NOTIFY_EVENT, {
        detail: { message, badge, type },
      })
    );
  }
};

export const NotificationProvider = ({ children }) => {
  // Always starts empty on page load/refresh
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback(({ message, badge = 'New', type = 'info' }) => {
    if (!message) return;
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message,
      badge,
      type,
      read: false,
      createdAt: new Date(),
    };
    setNotifications((prev) => [item, ...prev]);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e?.detail) {
        addNotification(e.detail);
      }
    };
    window.addEventListener(NOTIFY_EVENT, handler);
    return () => window.removeEventListener(NOTIFY_EVENT, handler);
  }, [addNotification]);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAllRead,
        clearNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
};

export default NotificationContext;
