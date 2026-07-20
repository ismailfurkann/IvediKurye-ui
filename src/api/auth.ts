import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, AuthResponse, ChangePasswordRequest, CurrentUser, LoginRequest } from '../types/api';

export const authApi = {
  login: async (data: LoginRequest) => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return unwrapApiResponse(res);
  },

  me: async () => {
    const res = await apiClient.get<ApiResponse<CurrentUser>>('/auth/me');
    return unwrapApiResponse(res);
  },

  changePassword: async (data: ChangePasswordRequest) => {
    const res = await apiClient.patch<ApiResponse<AuthResponse | CurrentUser | null>>('/auth/change-password', data);
    return unwrapApiResponse(res);
  },

  logout: async () => {
    await apiClient.post('/auth/logout').catch(() => undefined);
  },
};
