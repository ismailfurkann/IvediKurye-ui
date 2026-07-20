import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Restaurant, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const restaurantsApi = {
  getAll: async (params?: { page?: number; size?: number; search?: string; status?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Restaurant>>>('/restaurants', { params });
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Restaurant>>(`/restaurants/${id}`);
    return unwrapApiResponse(res);
  },
  getMine: async () => {
    const res = await apiClient.get<ApiResponse<Restaurant[]>>('/restaurants/mine');
    return unwrapApiResponse(res);
  },
  create: async (data: Partial<Restaurant>) => {
    const res = await apiClient.post<ApiResponse<Restaurant>>('/restaurants', data);
    return unwrapApiResponse(res);
  },
  update: async (id: IdParam, data: Partial<Restaurant>) => {
    const res = await apiClient.put<ApiResponse<Restaurant>>(`/restaurants/${id}`, data);
    return unwrapApiResponse(res);
  },
  assignOwner: async (id: IdParam, userId: IdParam) => {
    const res = await apiClient.post<ApiResponse<Restaurant>>(`/restaurants/${id}/assign-owner`, { userId });
    return unwrapApiResponse(res);
  },
  setStatus: async (id: IdParam, status: string) => {
    const res = await apiClient.patch<ApiResponse<Restaurant>>(`/restaurants/${id}/status`, { status });
    return unwrapApiResponse(res);
  },
};
