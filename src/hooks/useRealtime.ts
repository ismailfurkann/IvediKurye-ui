import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useWebSocket } from './useWebSocket';
import { useAuthStore } from '../stores/authStore';
import { useRealtimeStore } from '../stores/realtimeStore';
import { isManager, isRestaurant, isCourier } from '../utils/permissions';
import type { OrderStatusEvent, AssignmentEvent, CourierLocationEvent } from '../types/api';

export function useRealtime() {
  const { subscribe, connected } = useWebSocket();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const { handleOrderStatusEvent, handleAssignmentEvent, updateCourierLocation } = useRealtimeStore();

  useEffect(() => {
    if (!user || !connected) return;
    const subs: Array<{ unsubscribe: () => void } | null> = [];

    if (isManager(user.role)) {
      subs.push(subscribe('/topic/orders/ready', (data) => {
        const event = data as OrderStatusEvent;
        handleOrderStatusEvent(event);
        queryClient.invalidateQueries({ queryKey: ['orders', 'ready'] });
        queryClient.invalidateQueries({ queryKey: ['dispatch'] });
      }));
      subs.push(subscribe('/topic/orders/status', (data) => {
        const event = data as OrderStatusEvent;
        handleOrderStatusEvent(event);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['assignments', 'active'] });
      }));
      subs.push(subscribe('/topic/assignments', (data) => {
        const event = data as AssignmentEvent;
        handleAssignmentEvent(event);
        queryClient.invalidateQueries({ queryKey: ['assignments'] });
      }));
      subs.push(subscribe('/topic/couriers/location', (data) => {
        updateCourierLocation(data as CourierLocationEvent);
      }));
    }

    if (isCourier(user.role)) {
      subs.push(subscribe('/user/queue/assignments', (data) => {
        const event = data as AssignmentEvent;
        handleAssignmentEvent(event);
        queryClient.invalidateQueries({ queryKey: ['courier', 'active'] });
        queryClient.invalidateQueries({ queryKey: ['assignments', 'me'] });
      }));
      subs.push(subscribe('/user/queue/notifications', (data) => {
        handleAssignmentEvent(data as AssignmentEvent);
      }));
    }

    if (isRestaurant(user.role)) {
      subs.push(subscribe('/user/queue/orders', (data) => {
        const event = data as OrderStatusEvent;
        handleOrderStatusEvent(event);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }));
    }

    return () => {
      subs.forEach((sub) => sub?.unsubscribe());
    };
  }, [user, connected, subscribe, queryClient, handleOrderStatusEvent, handleAssignmentEvent, updateCourierLocation]);
}
