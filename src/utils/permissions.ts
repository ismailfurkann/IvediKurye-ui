import type { UserRole } from '../types/api';

type Permission =
  | 'ORDER_CREATE'
  | 'ORDER_CANCEL'
  | 'ORDER_EDIT'
  | 'ORDER_SUBMIT'
  | 'ORDER_ASSIGN'
  | 'ORDER_REASSIGN'
  | 'ORDER_VIEW_ALL'
  | 'COURIER_APPROVE'
  | 'COURIER_BLOCK'
  | 'COURIER_VIEW_ALL'
  | 'COMMISSION_PAY'
  | 'COMMISSION_VIEW'
  | 'RESTAURANT_MANAGE'
  | 'BRANCH_MANAGE'
  | 'REGION_MANAGE'
  | 'REPORT_VIEW'
  | 'ADMIN_PANEL'
  | 'DISPATCH_PANEL';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  PLATFORM_ADMIN: [
    'ORDER_VIEW_ALL', 'ORDER_ASSIGN', 'ORDER_REASSIGN', 'ORDER_CANCEL',
    'COURIER_APPROVE', 'COURIER_BLOCK', 'COURIER_VIEW_ALL',
    'COMMISSION_PAY', 'COMMISSION_VIEW',
    'RESTAURANT_MANAGE', 'BRANCH_MANAGE', 'REGION_MANAGE',
    'REPORT_VIEW', 'ADMIN_PANEL', 'DISPATCH_PANEL',
  ],
  PLATFORM_MANAGER: [
    'ORDER_VIEW_ALL', 'ORDER_ASSIGN', 'ORDER_REASSIGN', 'ORDER_CANCEL',
    'COURIER_VIEW_ALL', 'COMMISSION_VIEW', 'REPORT_VIEW', 'DISPATCH_PANEL',
  ],
  RESTAURANT_OWNER: [
    'ORDER_CREATE', 'ORDER_CANCEL', 'ORDER_EDIT', 'ORDER_SUBMIT',
  ],
  RESTAURANT_STAFF: [
    'ORDER_CREATE', 'ORDER_CANCEL', 'ORDER_EDIT', 'ORDER_SUBMIT',
  ],
  COURIER: [],
};

export function can(role: UserRole | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function isManager(role?: UserRole): boolean {
  return role === 'PLATFORM_MANAGER' || role === 'PLATFORM_ADMIN';
}

export function isRestaurant(role?: UserRole): boolean {
  return role === 'RESTAURANT_OWNER' || role === 'RESTAURANT_STAFF';
}

export function isCourier(role?: UserRole): boolean {
  return role === 'COURIER';
}

export function isAdmin(role?: UserRole): boolean {
  return role === 'PLATFORM_ADMIN';
}
