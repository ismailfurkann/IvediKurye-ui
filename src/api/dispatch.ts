import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Order, Assignment, Courier, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const dispatchApi = {
  getReadyOrders: async (): Promise<Order[]> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/orders/ready-for-dispatch');
    return unwrapApiResponse(res).content;
  },

  getActiveOrders: async (): Promise<Assignment[]> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Assignment>>>('/assignments/active');
    return unwrapApiResponse(res).content;
  },

  getAvailableCouriers: async (): Promise<Courier[]> => {
    const res = await apiClient.get<ApiResponse<Courier[]>>('/couriers/available');
    return unwrapApiResponse(res);
  },

  assign: async (orderId: IdParam, courierId: IdParam): Promise<Assignment> => {
    const res = await apiClient.post<ApiResponse<Assignment>>(
      `/orders/${orderId}/assign/${courierId}`
    );
    return unwrapApiResponse(res);
  },

  reassign: async (assignmentId: IdParam, newCourierId: IdParam, reason?: string): Promise<Assignment> => {
    const res = await apiClient.post<ApiResponse<Assignment>>(
      `/assignments/${assignmentId}/reassign`,
      { courierId: newCourierId, reason }
    );
    return unwrapApiResponse(res);
  },

  getAssignment: async (orderId: IdParam): Promise<Assignment> => {
    const res = await apiClient.get<ApiResponse<Assignment>>(
      `/orders/${orderId}/assignment`
    );
    return unwrapApiResponse(res);
  },

  getAssignmentHistory: async (orderId: IdParam): Promise<Assignment[]> => {
    const res = await apiClient.get<ApiResponse<Assignment[]>>(
      `/orders/${orderId}/assignment-history`
    );
    return unwrapApiResponse(res);
  },
};
