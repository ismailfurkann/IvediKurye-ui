import type { OrderStatus, OrderPriority, CourierApprovalStatus, CourierAvailability, RestaurantStatus } from '../../types/api';
import {
  ORDER_STATUS_LABELS, PRIORITY_LABELS, AVAILABILITY_LABELS, APPROVAL_LABELS
} from '../../utils/format';

interface Props {
  status: OrderStatus | OrderPriority | CourierApprovalStatus | CourierAvailability | RestaurantStatus | string;
  type?: 'order' | 'priority' | 'approval' | 'availability' | 'restaurant';
  size?: 'sm' | 'md';
}

const STATUS_CLASS: Record<string, string> = {
  // Order
  CREATED: 'badge-created', READY_FOR_DISPATCH: 'badge-ready',
  ASSIGNED: 'badge-assigned', ACCEPTED: 'badge-accepted',
  PICKED_UP: 'badge-picked', DELIVERED: 'badge-delivered',
  CANCELLED: 'badge-cancelled', FAILED: 'badge-failed',
  // Priority
  NORMAL: 'badge-normal', HIGH: 'badge-high', URGENT: 'badge-urgent',
  // Approval
  PENDING: 'badge-pending', APPROVED: 'badge-approved',
  REJECTED: 'badge-rejected', BLOCKED: 'badge-blocked',
  // Availability
  AVAILABLE: 'badge-approved', OFFLINE: 'badge-blocked', ON_BREAK: 'badge-pending',
  // Restaurant
  ACTIVE: 'badge-active', INACTIVE: 'badge-inactive', SUSPENDED: 'badge-suspended',
};

const STATUS_LABEL: Record<string, string> = {
  ...ORDER_STATUS_LABELS, ...PRIORITY_LABELS, ...APPROVAL_LABELS, ...AVAILABILITY_LABELS,
  ACTIVE: 'Aktif', INACTIVE: 'Pasif', SUSPENDED: 'Askıya Alındı',
};

export default function StatusBadge({ status, size = 'md' }: Props) {
  const cls = STATUS_CLASS[status] || 'badge-normal';
  const label = STATUS_LABEL[status] || status;
  return (
    <span className={`badge ${cls}`} style={size === 'sm' ? { fontSize: 10, padding: '2px 6px' } : {}}>
      {label}
    </span>
  );
}
