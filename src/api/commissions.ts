import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Commission, CommissionSummary, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const commissionsApi = {
  getAll: async (params?: { page?: number; size?: number; courierId?: IdParam; status?: string; period?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Commission>>>('/commissions', { params });
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Commission>>(`/commissions/${id}`);
    return unwrapApiResponse(res);
  },
  pay: async (id: IdParam) => {
    const res = await apiClient.post<ApiResponse<Commission>>(`/commissions/${id}/pay`);
    return unwrapApiResponse(res);
  },
  getMySummary: async (params?: { period?: string }) => {
    const res = await apiClient.get<ApiResponse<CommissionSummary>>('/commissions/me/summary', { params });
    return unwrapApiResponse(res);
  },
  getMy: async (params?: { page?: number; size?: number; period?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Commission>>>('/commissions/me', { params });
    return unwrapApiResponse(res);
  },
};
