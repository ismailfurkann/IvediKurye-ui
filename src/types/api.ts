export type UUID = string;
export type LegacyPosLocalId = string | number;

export type UserRole =
  | 'PLATFORM_ADMIN'
  | 'PLATFORM_MANAGER'
  | 'RESTAURANT_OWNER'
  | 'RESTAURANT_STAFF'
  | 'COURIER';

export type OrderStatus =
  | 'CREATED'
  | 'READY_FOR_DISPATCH'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'FAILED';

export type OrderPriority = 'NORMAL' | 'HIGH' | 'URGENT';
export type PaymentCollectionType = 'NO_COLLECTION' | 'CASH_ON_DELIVERY' | 'CARD_ON_DELIVERY' | 'PAID_ONLINE' | string;
export type AssignmentStatus = 'ASSIGNED' | 'ACCEPTED' | 'REJECTED' | 'PICKED_UP' | 'DELIVERED' | 'FAILED' | 'CANCELLED';
export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE' | 'ON_BREAK';
export type CourierAvailability = AvailabilityStatus;
export type VehicleType = 'MOTORBIKE' | 'BICYCLE' | 'CAR' | 'WALKING';
export type CourierApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'BLOCKED';
export type RegionStatus = 'ACTIVE' | 'INACTIVE';
export type RestaurantStatus = 'PENDING' | 'ACTIVE' | 'PASSIVE' | 'SUSPENDED';
export type CommissionStatus = 'PENDING' | 'PAID' | 'CANCELLED' | string;

export interface ApiResponse<T> {
  success: boolean;
  message?: string | null;
  data: T;
  timestamp?: string;
  errorCode?: string;
  validationErrors?: Record<string, string> | string[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface CurrentUser {
  id: UUID;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  restaurantId?: UUID | null;
  branchIds: UUID[];
  courierId?: UUID | null;
  mustChangePassword?: boolean;
}

export type User = CurrentUser;

export interface AuthResponse {
  token: string;
  mustChangePassword?: boolean;
  user?: CurrentUser;
}

export interface Restaurant {
  id: UUID;
  name: string;
  email?: string | null;
  phone?: string | null;
  status: RestaurantStatus;
  ownerUserId?: UUID | null;
  ownerName?: string | null;
  branchCount: number;
  activeCourierCount: number;
  todayOrderCount: number;
  totalCommission: number;
  logoUrl?: string | null;
  createdAt: string;
}

export interface Branch {
  id: UUID;
  name: string;
  restaurantId: UUID;
  restaurantName: string;
  address: string;
  district?: string | null;
  city?: string | null;
  phone?: string | null;
  isActive: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export interface Region {
  id: UUID;
  name: string;
  city: string;
  district: string;
  status: RegionStatus;
}

export interface Order {
  id: UUID;
  orderCode: string;
  branchId: UUID;
  branchName: string;
  restaurantId: UUID;
  restaurantName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerLatitude?: number | null;
  customerLongitude?: number | null;
  orderAmount: number;
  deliveryFee: number;
  totalAmount: number;
  paymentCollectionType: PaymentCollectionType;
  priority: OrderPriority;
  notes?: string | null;
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  activeAssignment?: Assignment | null;
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StatusHistoryEntry {
  id: UUID;
  orderId: UUID;
  oldStatus?: OrderStatus | null;
  newStatus: OrderStatus;
  actorUserId?: UUID | null;
  actorName?: string | null;
  note?: string | null;
  occurredAt: string;
}

export interface CreateOrderRequest {
  branchId: UUID;
  orderCode?: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerLatitude?: number | null;
  customerLongitude?: number | null;
  orderAmount: number;
  deliveryFee: number;
  paymentCollectionType: PaymentCollectionType;
  priority: OrderPriority;
  notes?: string | null;
}

export interface Courier {
  id: UUID;
  userId: UUID;
  fullName: string;
  email: string;
  phone?: string | null;
  vehicleType: VehicleType;
  plateNumber?: string | null;
  availability: AvailabilityStatus;
  approvalStatus: CourierApprovalStatus;
  rating: number;
  activeAssignmentCount: number;
  totalDeliveries: number;
  regionId?: UUID | null;
  regionName?: string | null;
  lastLocationLat?: number | null;
  lastLocationLng?: number | null;
  lastLocationAt?: string | null;
  avatarUrl?: string | null;
  approvedAt?: string | null;
  createdAt: string;
}

export interface CourierLocation {
  courierId: UUID;
  courierFullName: string;
  latitude: number;
  longitude: number;
  recordedAt: string;
}

export interface Assignment {
  id: UUID;
  orderId: UUID;
  orderCode: string;
  courierId: UUID;
  courierName: string;
  courierPhone?: string | null;
  courierVehicleType: VehicleType | string;
  status: AssignmentStatus;
  assignedAt?: string | null;
  acceptedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  failedAt?: string | null;
  cancelledAt?: string | null;
  failureReason?: string | null;
  restaurantName: string;
  branchName: string;
  customerAddress: string;
  orderAmount: number;
  deliveryFee: number;
  paymentCollectionType: PaymentCollectionType;
  notes?: string | null;
  customerName: string;
  customerPhone: string;
}

export interface AssignRequest {
  courierId: UUID;
  orderId: UUID;
}

export interface Commission {
  id: UUID;
  courierId: UUID;
  courierName: string;
  orderId: UUID;
  orderCode: string;
  amount: number;
  rate: number;
  netAmount: number;
  status: CommissionStatus;
  period: string;
  paidAt?: string | null;
  createdAt: string;
}

export interface CommissionSummary {
  totalDeliveries: number;
  pendingAmount: number;
  paidAmount: number;
  totalAmount: number;
  currentPeriodAmount: number;
}

export interface DashboardStats {
  todayOrders: number;
  readyForDispatch: number;
  activeDeliveries: number;
  delivered: number;
  failed: number;
  cancelled: number;
  activeCouriers: number;
  averageDeliveryMinutes: number;
}

export interface AdminDashboardStats {
  totalRestaurants: number;
  totalBranches: number;
  totalCouriers: number;
  activeCouriers: number;
  pendingApprovalCouriers: number;
  todayDeliveries: number;
  totalCommission: number;
  failedDeliveries: number;
}

export interface CourierPerformance {
  courierId: UUID;
  courierName: string;
  vehicleType: string;
  rating: number;
  totalAssignments: number;
  deliveredCount: number;
  failedCount: number;
  avgDeliveryMinutes: number;
}

export interface OrderStatusEvent {
  type: 'ORDER_STATUS_CHANGED';
  orderId: UUID;
  orderCode: string;
  branchId: UUID;
  restaurantId: UUID;
  oldStatus: OrderStatus;
  newStatus: OrderStatus;
  actorUserId?: UUID;
  occurredAt: string;
}

export interface AssignmentEvent {
  type: 'ASSIGNMENT_CREATED' | 'ASSIGNMENT_UPDATED';
  assignmentId: UUID;
  orderId: UUID;
  orderCode: string;
  courierId: UUID;
  status: AssignmentStatus;
  occurredAt: string;
}

export interface CourierLocationEvent {
  type: 'COURIER_LOCATION_UPDATED';
  courierId: UUID;
  courierFullName: string;
  latitude: number;
  longitude: number;
  recordedAt: string;
}

export type RealtimeEvent = OrderStatusEvent | AssignmentEvent | CourierLocationEvent;

export interface OrderFilterParams {
  page?: number;
  size?: number;
  status?: OrderStatus;
  branchId?: UUID;
  restaurantId?: UUID;
  search?: string;
  startDate?: string;
  endDate?: string;
  priority?: OrderPriority;
}

export interface CourierFilterParams {
  page?: number;
  size?: number;
  availability?: AvailabilityStatus;
  approvalStatus?: CourierApprovalStatus;
  vehicleType?: VehicleType;
  regionId?: UUID;
  search?: string;
}
