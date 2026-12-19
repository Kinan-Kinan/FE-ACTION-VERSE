import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    orderId: 'AV-20261205-001',
    title: 'Your order #AV-20261205-001 has been delivered!',
    message: 'Your Phainon Eternal Edition has arrived. Happy collecting!',
    timeLabel: '1 hour ago',
    createdAt: '2026-12-19T04:20:00.000Z',
    read: false,
  },
  {
    id: 'notif-2',
    orderId: 'AV-20251018-001',
    title: 'Your order #AV-20251018-001 has been shipped.',
    message: 'On its way to your address.',
    timeLabel: '5 hours ago',
    createdAt: '2026-12-19T00:15:00.000Z',
    read: false,
  },
  {
    id: 'notif-3',
    orderId: 'AV-20251019-001',
    title: 'Your order #AV-20251019-001 is being processed.',
    message: "We're preparing your figure.",
    timeLabel: '2 days ago',
    createdAt: '2026-12-17T08:00:00.000Z',
    read: true,
  },
  {
    id: 'notif-4',
    orderId: null,
    title: 'Your order #AV-20261120-009 was cancelled.',
    message: 'Stock has been restored to the catalog.',
    timeLabel: '1 week ago',
    createdAt: '2026-12-12T08:00:00.000Z',
    read: true,
  },
]

export const useNotificationStore = create(
  persist(
    (set, get) => ({
      notifications: INITIAL_NOTIFICATIONS,
      addNotification: ({ orderId = null, title, message }) =>
        set((state) => ({
          notifications: [
            {
              id: `notif-${Date.now()}`,
              orderId,
              title,
              message,
              timeLabel: 'Just now',
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...state.notifications,
          ],
        })),
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),
      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),
      unreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    {
      name: 'actionverse-notifications',
    },
  ),
)
