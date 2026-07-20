import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Region, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const regionsApi = {
  getAll: async (params?: { page?: number; size?: number; status?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Region>>>('/regions', { params });
    return unwrapApiResponse(res);
  },
  getActive: async () => {
    const res = await apiClient.get<ApiResponse<Region[]>>('/regions/active');
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Region>>(`/regions/${id}`);
    return unwrapApiResponse(res);
  },
  create: async (data: { name: string; city: string; district: string }) => {
    const res = await apiClient.post<ApiResponse<Region>>('/regions', data);
    return unwrapApiResponse(res);
  },
  update: async (id: IdParam, data: Partial<Region>) => {
    const res = await apiClient.put<ApiResponse<Region>>(`/regions/${id}`, data);
    return unwrapApiResponse(res);
  },
  toggleStatus: async (id: IdParam) => {
    const res = await apiClient.patch<ApiResponse<Region>>(`/regions/${id}/toggle-status`);
    return unwrapApiResponse(res);
  },
};
