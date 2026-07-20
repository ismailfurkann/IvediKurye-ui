import { create } from 'zustand';
import type { OrderStatusEvent, AssignmentEvent, CourierLocationEvent } from '../types/api';

interface Notification {
  id: string;
  type: 'order' | 'assignment' | 'location' | 'info';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  data?: unknown;
}

interface RealtimeState {
  connected: boolean;
  newOrderCount: number;
  notifications: Notification[];
  courierLocations: Record<number, CourierLocationEvent>;

  setConnected: (v: boolean) => void;
  incrementNewOrders: () => void;
  resetNewOrders: () => void;
  addNotification: (n: Omit<Notification, 'id' | 'read'>) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  updateCourierLocation: (event: CourierLocationEvent) => void;
  handleOrderStatusEvent: (event: OrderStatusEvent) => void;
  handleAssignmentEvent: (event: AssignmentEvent) => void;
}

export const useRealtimeStore = create<RealtimeState>()((set) => ({
  connected: false,
  newOrderCount: 0,
  notifications: [],
  courierLocations: {},

  setConnected: (v) => set({ connected: v }),
  incrementNewOrders: () => set((s) => ({ newOrderCount: s.newOrderCount + 1 })),
  resetNewOrders: () => set({ newOrderCount: 0 }),

  addNotification: (n) =>
    set((s) => ({
      notifications: [
        { ...n, id: crypto.randomUUID(), read: false },
        ...s.notifications.slice(0, 49),
      ],
    })),

  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),

  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  updateCourierLocation: (event) =>
    set((s) => ({
      courierLocations: {
        ...s.courierLocations,
        [event.courierId]: event,
      },
    })),

  handleOrderStatusEvent: (event) => {
    const msg = `#${event.orderCode}: ${event.oldStatus} → ${event.newStatus}`;
    set((s) => {
      const newNotif: Notification = {
        id: crypto.randomUUID(),
        type: 'order',
        title: 'Sipariş Durumu Değişti',
        message: msg,
        read: false,
        timestamp: event.occurredAt,
        data: event,
      };
      const newCount =
        event.newStatus === 'READY_FOR_DISPATCH'
          ? s.newOrderCount + 1
          : s.newOrderCount;
      return {
        notifications: [newNotif, ...s.notifications.slice(0, 49)],
        newOrderCount: newCount,
      };
    });
  },

  handleAssignmentEvent: (event) => {
    set((s) => {
      const newNotif: Notification = {
        id: crypto.randomUUID(),
        type: 'assignment',
        title: 'Yeni Atama',
        message: `#${event.orderCode} siparişi atandı`,
        read: false,
        timestamp: event.occurredAt,
        data: event,
      };
      return {
        notifications: [newNotif, ...s.notifications.slice(0, 49)],
      };
    });
  },
}));
