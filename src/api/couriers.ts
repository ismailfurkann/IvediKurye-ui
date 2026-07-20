import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, Courier, PageResponse, CourierFilterParams, CourierAvailability, UUID } from '../types/api';
type IdParam = UUID;

export const couriersApi = {
  getAll: async (params?: CourierFilterParams) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Courier>>>('/couriers', { params });
    return unwrapApiResponse(res);
  },
  getById: async (id: IdParam) => {
    const res = await apiClient.get<ApiResponse<Courier>>(`/couriers/${id}`);
    return unwrapApiResponse(res);
  },
  getAvailable: async () => {
    const res = await apiClient.get<ApiResponse<Courier[]>>('/couriers/available');
    return unwrapApiResponse(res);
  },
  getMe: async () => {
    const res = await apiClient.get<ApiResponse<Courier>>('/couriers/me');
    return unwrapApiResponse(res);
  },
  updateAvailability: async (availability: CourierAvailability) => {
    const res = await apiClient.patch<ApiResponse<Courier>>('/couriers/me/availability', { status: availability });
    return unwrapApiResponse(res);
  },
  approve: async (id: IdParam) => {
    const res = await apiClient.post<ApiResponse<Courier>>(`/couriers/${id}/approve`);
    return unwrapApiResponse(res);
  },
  reject: async (id: IdParam, reason?: string) => {
    const res = await apiClient.post<ApiResponse<Courier>>(`/couriers/${id}/reject`, { reason });
    return unwrapApiResponse(res);
  },
  block: async (id: IdParam, reason?: string) => {
    const res = await apiClient.post<ApiResponse<Courier>>(`/couriers/${id}/block`, { reason });
    return unwrapApiResponse(res);
  },
  updateLocation: async (latitude: number, longitude: number) => {
    await apiClient.post('/couriers/me/location', { latitude, longitude });
  },
  updateProfile: async (_id: IdParam, data: Partial<Pick<Courier, 'vehicleType' | 'plateNumber' | 'regionId'>>) => {
    const res = await apiClient.put<ApiResponse<Courier>>('/couriers/me', data);
    return unwrapApiResponse(res);
  },
};
