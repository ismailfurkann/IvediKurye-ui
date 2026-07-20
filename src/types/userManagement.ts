import type { UserRole, UUID, VehicleType } from './api';

export type UserStatus = 'ACTIVE' | 'PASSIVE' | 'BLOCKED' | 'PENDING' | string;

export interface UserManagementResponse {
  id: UUID;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status: UserStatus;
  restaurantId?: UUID | null;
  restaurantName?: string | null;
  branchIds: UUID[];
  branchNames: string[];
  courierId?: UUID | null;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface ManagedCourierRequest {
  vehicleType: VehicleType;
  plateNumber?: string | null;
  regionId?: UUID | null;
}

export interface ManagedUserRequest {
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  temporaryPassword?: string;
  restaurantId?: UUID | null;
  branchIds?: UUID[];
  courier?: ManagedCourierRequest | null;
}

export type ManagedUserUpdateRequest = Omit<ManagedUserRequest, 'email' | 'temporaryPassword'>;

export interface UserFilterParams {
  page?: number;
  size?: number;
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  restaurantId?: UUID;
}
