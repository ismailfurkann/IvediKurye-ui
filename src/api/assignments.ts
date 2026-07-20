import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Assignment, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const assignmentsApi = {
  assign: async (orderId: IdParam, courierId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/orders/${orderId}/assign/${courierId}`);
    return unwrapApiResponse(res);
  },
  reassign: async (assignmentId: IdParam, courierId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/reassign`, { courierId });
    return unwrapApiResponse(res);
  },
  accept: async (assignmentId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/accept`);
    return unwrapApiResponse(res);
  },
  reject: async (assignmentId: IdParam, reason?: string) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/reject`, { reason });
    return unwrapApiResponse(res);
  },
  pickup: async (assignmentId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/pickup`);
    return unwrapApiResponse(res);
  },
  deliver: async (assignmentId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/deliver`);
    return unwrapApiResponse(res);
  },
  fail: async (assignmentId: IdParam, reason?: string) => {
    const res = await apiClient.post<ApiResponse<Assignment>>(`/assignments/${assignmentId}/fail`, { reason });
    return unwrapApiResponse(res);
  },
  getMy: async (params?: { page?: number; size?: number; status?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Assignment>>>('/assignments/me', { params });
    return unwrapApiResponse(res);
  },
  getActive: async (params?: { page?: number; size?: number }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Assignment>>>('/assignments/active', { params });
    return unwrapApiResponse(res);
  },
  getByCourier: async (courierId: IdParam, params?: { page?: number; size?: number; status?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Assignment>>>(`/couriers/${courierId}/assignments`, { params });
    return unwrapApiResponse(res);
  },
};
