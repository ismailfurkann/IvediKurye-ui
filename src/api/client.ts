import axios, { AxiosError, type AxiosResponse } from 'axios';
import { useAuthStore } from '../stores/authStore';
import type { ApiResponse } from '../types/api';

const DEFAULT_BASE_URL = 'http://localhost:8080/api/v1';
const BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL;

export interface ApiClientError {
  status?: number;
  message: string;
  errorCode?: string;
  validationErrors?: Record<string, string> | string[];
  isNetworkError?: boolean;
}

export class ApiError extends Error implements ApiClientError {
  status?: number;
  errorCode?: string;
  validationErrors?: Record<string, string> | string[];
  isNetworkError?: boolean;

  constructor(error: ApiClientError) {
    super(error.message);
    this.name = 'ApiError';
    this.status = error.status;
    this.errorCode = error.errorCode;
    this.validationErrors = error.validationErrors;
    this.isNetworkError = error.isNetworkError;
  }
}

export const getApiErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (Array.isArray(error.validationErrors)) return error.validationErrors.join(', ');
    if (error.validationErrors) return Object.values(error.validationErrors).join(', ');
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Beklenmeyen bir hata oluştu.';
};

const redirectOnce = (path: string) => {
  if (window.location.pathname !== path) {
    window.location.assign(path);
  }
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    const apiError = new ApiError({
      status,
      message:
        payload?.message ||
        payload?.errorCode ||
        (error.code === 'ECONNABORTED' ? 'İstek zaman aşımına uğradı.' : 'Sunucuya ulaşılamadı.'),
      errorCode: payload?.errorCode,
      validationErrors: payload?.validationErrors,
      isNetworkError: !error.response,
    });

    if (status === 401) {
      useAuthStore.getState().clearAuth();
      redirectOnce('/login');
    }

    if (status === 403 && payload?.errorCode === 'PASSWORD_CHANGE_REQUIRED') {
      redirectOnce('/change-password');
    }

    return Promise.reject(apiError);
  }
);

export const unwrapApiResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  const body = response.data;
  if (!body.success) {
    throw new ApiError({
      message: body.message || body.errorCode || 'İşlem başarısız.',
      errorCode: body.errorCode,
      validationErrors: body.validationErrors,
    });
  }
  return body.data;
};

export default apiClient;
