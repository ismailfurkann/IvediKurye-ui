import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Branch, PageResponse, UUID } from '../types/api';
type IdParam = UUID;

export const branchesApi = {
  getAll: async (params?: { page?: number; size?: number; restaurantId?: IdParam; search?: string }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Branch>>>('/branches', { params });
    return unwrapApiResponse(res);
  },
  getByRestaurant: async (restaurantId: IdParam) => {
    const res = await apiClient.get<ApiResponse<Branch[]>>(`/restaurants/${restaurantId}/branches`);
    return unwrapApiResponse(res);
  },
  getMyBranches: async () => {
    const res = await apiClient.get<ApiResponse<Branch[]>>('/branches/me');
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Branch>>(`/branches/${id}`);
    return unwrapApiResponse(res);
  },
  create: async (restaurantId: IdParam, data: Partial<Branch>) => {
    const res = await apiClient.post<ApiResponse<Branch>>(`/restaurants/${restaurantId}/branches`, data);
    return unwrapApiResponse(res);
  },
  update: async (id: IdParam, data: Partial<Branch>) => {
    const res = await apiClient.put<ApiResponse<Branch>>(`/branches/${id}`, data);
    return unwrapApiResponse(res);
  },
  toggleStatus: async (id: IdParam) => {
    const res = await apiClient.patch<ApiResponse<Branch>>(`/branches/${id}/toggle-status`);
    return unwrapApiResponse(res);
  },
};
