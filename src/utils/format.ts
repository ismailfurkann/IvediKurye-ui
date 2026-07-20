import { format, formatDistanceToNow, parseISO, differenceInMinutes } from 'date-fns';
import { tr } from 'date-fns/locale';
import type { OrderPriority, OrderStatus, VehicleType, UserRole, AvailabilityStatus, CourierApprovalStatus, PaymentCollectionType } from '../types/api';

// ─── Currency ────────────────────────────────────────────────────────────────
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(amount);
}

// ─── Date & Time ─────────────────────────────────────────────────────────────
export function formatDateTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy HH:mm', { locale: tr });
  } catch {
    return dateStr;
  }
}

export function formatTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'HH:mm');
  } catch {
    return dateStr;
  }
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy', { locale: tr });
  } catch {
    return dateStr;
  }
}

export function formatRelativeTime(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: tr });
  } catch {
    return dateStr;
  }
}

export function calculateWaitingTime(submittedAt: string): { minutes: number; label: string; isOverdue: boolean } {
  try {
    const minutes = differenceInMinutes(new Date(), parseISO(submittedAt));
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const label = hours > 0 ? `${hours}s ${mins}dk bekleniyor` : `${minutes}dk bekleniyor`;
    return { minutes, label, isOverdue: minutes > 30 };
  } catch {
    return { minutes: 0, label: '-', isOverdue: false };
  }
}

// ─── Status Labels ────────────────────────────────────────────────────────────
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  CREATED: 'Oluşturuldu',
  READY_FOR_DISPATCH: 'Hazır / Atama Bekliyor',
  ASSIGNED: 'Kuryeye Atandı',
  ACCEPTED: 'Kurye Kabul Etti',
  PICKED_UP: 'Teslim Alındı',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi',
  FAILED: 'Başarısız',
};

export const PRIORITY_LABELS: Record<OrderPriority, string> = {
  NORMAL: 'Normal',
  HIGH: 'Yüksek',
  URGENT: 'Acil',
};

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  MOTORBIKE: 'Motosiklet',
  BICYCLE: 'Bisiklet',
  CAR: 'Otomobil',
  WALKING: 'Yaya',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  PLATFORM_ADMIN: 'Süper Admin',
  PLATFORM_MANAGER: 'Platform Yöneticisi',
  RESTAURANT_OWNER: 'Restoran Sahibi',
  RESTAURANT_STAFF: 'Restoran Personeli',
  COURIER: 'Kurye',
};

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  AVAILABLE: 'Müsait',
  BUSY: 'Meşgul',
  OFFLINE: 'Çevrimdışı',
  ON_BREAK: 'Molada',
};

export const APPROVAL_LABELS: Record<CourierApprovalStatus, string> = {
  PENDING: 'Bekliyor',
  APPROVED: 'Onaylı',
  REJECTED: 'Reddedildi',
  BLOCKED: 'Engellendi',
};

export const PAYMENT_LABELS: Record<PaymentCollectionType, string> = {
  NO_COLLECTION: 'Ödeme Yok',
  CASH_ON_DELIVERY: 'Kapıda Nakit',
  CARD_ON_DELIVERY: 'Kapıda Kart',
  PAID_ONLINE: 'Online Ödeme',
};

// ─── Maps ─────────────────────────────────────────────────────────────────────
export function openMapsUrl(address: string, lat?: number, lng?: number): string {
  if (lat && lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

// ─── Phone ───────────────────────────────────────────────────────────────────
export function callPhone(phone: string): string {
  return `tel:${phone.replace(/\s/g, '')}`;
}
