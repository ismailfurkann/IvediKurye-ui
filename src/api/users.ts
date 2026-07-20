import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, PageResponse, UUID } from '../types/api';
import type {
  ManagedUserRequest,
  ManagedUserUpdateRequest,
  UserFilterParams,
  UserManagementResponse,
  UserStatus,
} from '../types/userManagement';

export const usersApi = {
  getAll: async (params?: UserFilterParams) => {
    const res = await apiClient.get<ApiResponse<PageResponse<UserManagementResponse>>>('/users', { params });
    return unwrapApiResponse(res);
  },

  getById: async (id: UUID) => {
    const res = await apiClient.get<ApiResponse<UserManagementResponse>>(`/users/${id}`);
    return unwrapApiResponse(res);
  },

  create: async (data: ManagedUserRequest) => {
    const res = await apiClient.post<ApiResponse<UserManagementResponse>>('/users', data);
    return unwrapApiResponse(res);
  },

  update: async (id: UUID, data: ManagedUserUpdateRequest) => {
    const res = await apiClient.put<ApiResponse<UserManagementResponse>>(`/users/${id}`, data);
    return unwrapApiResponse(res);
  },

  setStatus: async (id: UUID, status: UserStatus) => {
    const res = await apiClient.patch<ApiResponse<UserManagementResponse>>(`/users/${id}/status`, { status });
    return unwrapApiResponse(res);
  },

  resetPassword: async (id: UUID, temporaryPassword: string) => {
    const res = await apiClient.post<ApiResponse<UserManagementResponse>>(`/users/${id}/reset-password`, {
      temporaryPassword,
    });
    return unwrapApiResponse(res);
  },
};
