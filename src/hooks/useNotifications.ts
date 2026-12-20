import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export type NotificationType = 'scan' | 'gps' | 'security' | 'billing' | 'user' | 'child' | 'info';

export interface AccountNotification {
  id: number;
  accountId: number;
  type: NotificationType | string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export function useNotifications() {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<AccountNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchNotifications = useCallback(async (silent = false) => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      if (!silent) setLoading(true);
      const res = await api.get('/notifications');
      const payload = res.data?.data ?? res.data;
      const items: AccountNotification[] = Array.isArray(payload?.items) ? payload.items : [];
      const count = typeof payload?.unreadCount === 'number'
        ? payload.unreadCount
        : items.filter((n) => !n.isRead).length;
      setNotifications(items);
      setUnreadCount(count);
    } catch {
      // Non-blocking: header notification dropdown fails silently on transient errors
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (id: number) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isRead: true, readAt: item.readAt || new Date().toISOString() } : item
      )
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      fetchNotifications(true);
    }
  }, [fetchNotifications]);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, isRead: true, readAt: item.readAt || new Date().toISOString() }))
    );
    setUnreadCount(0);
    try {
      await api.patch('/notifications/read-all');
    } catch {
      fetchNotifications(true);
    }
  }, [fetchNotifications]);

  const deleteNotification = useCallback(async (id: number) => {
    let wasUnread = false;
    setNotifications((prev) => {
      const target = prev.find((n) => n.id === id);
      if (target && !target.isRead) wasUnread = true;
      return prev.filter((n) => n.id !== id);
    });
    if (wasUnread) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    try {
      await api.delete(`/notifications/${id}`);
    } catch {
      fetchNotifications(true);
    }
  }, [fetchNotifications]);

  useEffect(() => {
    fetchNotifications(false);
    if (!isAuthenticated) return;
    const interval = window.setInterval(() => fetchNotifications(true), 60000);
    return () => window.clearInterval(interval);
  }, [isAuthenticated, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
