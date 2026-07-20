import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Order, PageResponse, CreateOrderRequest, OrderFilterParams, UUID } from '../types/api';
type IdParam = UUID;

export const ordersApi = {
  getAll: async (params?: OrderFilterParams) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/orders', { params });
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
    return unwrapApiResponse(res);
  },
  getHistory: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Order['statusHistory']>>(`/orders/${id}/history`);
    return unwrapApiResponse(res);
  },
  create: async (data: CreateOrderRequest) => {
    const res = await apiClient.post<ApiResponse<Order>>('/orders', data);
    return unwrapApiResponse(res);
  },
  update: async (id: IdParam, data: Partial<CreateOrderRequest>) => {
    const res = await apiClient.put<ApiResponse<Order>>(`/orders/${id}`, data);
    return unwrapApiResponse(res);
  },
  submitForDispatch: async (id: IdParam) => {
    const res = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/submit`);
    return unwrapApiResponse(res);
  },
  cancel: async (id: IdParam, reason?: string) => {
    const res = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/cancel`, { reason });
    return unwrapApiResponse(res);
  },
  getReadyForDispatch: async (params?: OrderFilterParams) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/orders/ready-for-dispatch', { params });
    return unwrapApiResponse(res);
  },
};
