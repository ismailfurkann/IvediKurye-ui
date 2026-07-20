import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, DashboardStats, AdminDashboardStats, CourierPerformance, UUID } from '../types/api';

export const reportsApi = {
  getManagerDashboard: async () => {
    const res = await apiClient.get<ApiResponse<DashboardStats>>('/reports/manager/dashboard');
    return unwrapApiResponse(res);
  },
  getRestaurantDashboard: async (branchId?: UUID) => {
    const res = await apiClient.get<ApiResponse<DashboardStats>>('/reports/restaurant/dashboard', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  getAdminDashboard: async () => {
    const res = await apiClient.get<ApiResponse<AdminDashboardStats>>('/reports/admin/dashboard');
    return unwrapApiResponse(res);
  },
  getDeliveryStats: async (params: { startDate: string; endDate: string; restaurantId?: UUID; branchId?: UUID }) => {
    const res = await apiClient.get<ApiResponse<unknown>>('/reports/deliveries', { params });
    return unwrapApiResponse(res);
  },
  getCourierPerformance: async (params: { startDate: string; endDate: string }) => {
    const res = await apiClient.get<ApiResponse<CourierPerformance[]>>('/reports/courier-performance', { params });
    return unwrapApiResponse(res);
  },
};
