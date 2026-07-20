import apiClient, { unwrapApiResponse } from './client';
import type { ApiResponse, LegacyPosLocalId } from '../types/api';
import type { PosCategory, PosCustomer, PosPickupOrder, PosProduct, PosTable } from '../types/pos';
type IdParam = LegacyPosLocalId;

export const posApi = {
  getCategories: async (branchId?: IdParam) => {
    const res = await apiClient.get<ApiResponse<PosCategory[]>>('/pos/categories', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  getProducts: async (branchId?: IdParam) => {
    const res = await apiClient.get<ApiResponse<PosProduct[]>>('/pos/products', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  getTables: async (branchId?: IdParam) => {
    const res = await apiClient.get<ApiResponse<PosTable[]>>('/pos/tables', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  updateTables: async (branchId: IdParam | undefined, tables: PosTable[]) => {
    const res = await apiClient.put<ApiResponse<PosTable[]>>('/pos/tables', { branchId, tables });
    return unwrapApiResponse(res);
  },
  getCustomers: async (branchId?: IdParam) => {
    const res = await apiClient.get<ApiResponse<PosCustomer[]>>('/pos/customers', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  getPickupOrders: async (branchId?: IdParam) => {
    const res = await apiClient.get<ApiResponse<PosPickupOrder[]>>('/pos/pickup-orders', { params: { branchId } });
    return unwrapApiResponse(res);
  },
  updatePickupOrders: async (branchId: IdParam | undefined, pickupOrders: PosPickupOrder[]) => {
    const res = await apiClient.put<ApiResponse<PosPickupOrder[]>>('/pos/pickup-orders', { branchId, pickupOrders });
    return unwrapApiResponse(res);
  },
};
