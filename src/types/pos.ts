export type RestaurantOrderType = 'TABLE' | 'PICKUP' | 'DELIVERY' | 'HISTORY';

export type RestaurantOrderSource =
  | 'PHONE'
  | 'TRENDYOL'
  | 'YEMEKSEPETI'
  | 'GETIR'
  | 'WEBSITE'
  | 'INSTAGRAM';

export type RestaurantPreparationStatus = 'DRAFT' | 'PREPARING' | 'READY';

export interface PosProduct {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  imageUrl?: string;
  description?: string;
  isAvailable: boolean;
  isFavorite?: boolean;
}

export interface PosCartItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  note?: string;
}

export interface PosOrderDraft {
  id?: string;
  orderCode?: string;
  orderType: RestaurantOrderType;
  source?: RestaurantOrderSource;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  deliveryRegionId?: string;
  deliveryNote?: string;
  items: PosCartItem[];
  subtotal: number;
  discount: number;
  serviceFee: number;
  deliveryFee: number;
  total: number;
  paymentType?: string;
  preparationStatus: RestaurantPreparationStatus;
}

export interface PosCategory {
  id: string;
  name: string;
  icon: string;
}

export interface PosTable {
  id: string;
  name: string;
  status: 'EMPTY' | 'OCCUPIED' | 'BILL_PENDING' | 'RESERVED';
  capacity: number;
  activeCustomerCount?: number;
  startTime?: string;
  items?: PosCartItem[];
  waitMinutes?: number;
}

export interface PosCustomer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  region?: string;
}

export interface PosPickupOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  takeawayPerson?: string;
  items: PosCartItem[];
  notes?: string;
  prepTimeMinutes?: number;
  pickupCode?: string;
  status: 'DRAFT' | 'PREPARING' | 'READY' | 'DELIVERED';
  paymentType?: string;
  createdAt: string;
  subtotal: number;
  discount: number;
  total: number;
}
