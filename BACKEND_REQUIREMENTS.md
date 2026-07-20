# Backend Data Requirements

Frontend artik mock data kullanmiyor. Backend asagidaki veri alanlarini ve endpointleri saglamali.

## Ortak yanit formatlari

Tum endpointler su formatta donmeli:

```json
{ "success": true, "message": "optional", "data": {} }
```

Sayfali listeler:

```json
{
  "success": true,
  "data": {
    "content": [],
    "totalElements": 0,
    "totalPages": 0,
    "size": 20,
    "number": 0,
    "first": true,
    "last": true
  }
}
```

## Auth ve kullanici

Gerekli data:

- `User`: `id`, `fullName`, `email`, `phone`, `role`, opsiyonel `restaurantId`, `branchIds`, `courierId`
- Roller: `PLATFORM_ADMIN`, `PLATFORM_MANAGER`, `RESTAURANT_OWNER`, `RESTAURANT_STAFF`, `COURIER`

Endpointler:

- `POST /auth/login`
- `POST /auth/register`
- `GET /auth/me`
- `PATCH /auth/change-password`
- `POST /auth/logout`

## Restoran ve sube

Gerekli data:

- `Restaurant`: `id`, `name`, `email`, `phone`, `status`, `ownerUserId`, `ownerName`, `branchCount`, `activeCourierCount`, `todayOrderCount`, `totalCommission`, `logoUrl`, `createdAt`
- `Branch`: `id`, `name`, `restaurantId`, `restaurantName`, `address`, `district`, `city`, `phone`, `isActive`, `latitude`, `longitude`
- Status: `PENDING`, `ACTIVE`, `PASSIVE`, `SUSPENDED`

Endpointler:

- `GET /restaurants?page=&size=&search=&status=`
- `GET /restaurants/mine`
- `GET /restaurants/{id}`
- `POST /restaurants`
- `PUT /restaurants/{id}`
- `POST /restaurants/{id}/assign-owner`
- `PATCH /restaurants/{id}/status`
- `GET /branches?page=&size=&restaurantId=&search=`
- `GET /branches/me`
- `GET /branches/{id}`
- `GET /restaurants/{restaurantId}/branches`
- `POST /restaurants/{restaurantId}/branches`
- `PUT /branches/{id}`
- `PATCH /branches/{id}/toggle-status`

## Bolge

Gerekli data:

- `Region`: `id`, `name`, `city`, `district`, `status`
- Status: `ACTIVE`, `INACTIVE`

Endpointler:

- `GET /regions?page=&size=&status=`
- `GET /regions/active`
- `GET /regions/{id}`
- `POST /regions`
- `PUT /regions/{id}`
- `PATCH /regions/{id}/toggle-status`

## Kurye

Gerekli data:

- `Courier`: `id`, `userId`, `fullName`, `email`, `phone`, `vehicleType`, `plateNumber`, `availability`, `approvalStatus`, `rating`, `activeAssignmentCount`, `totalDeliveries`, `regionId`, `regionName`, `lastLocationLat`, `lastLocationLng`, `lastLocationAt`, `avatarUrl`, `approvedAt`, `createdAt`
- `vehicleType`: `MOTORBIKE`, `BICYCLE`, `CAR`, `WALKING`
- `availability`: `AVAILABLE`, `BUSY`, `OFFLINE`, `ON_BREAK`
- `approvalStatus`: `PENDING`, `APPROVED`, `REJECTED`, `BLOCKED`

Endpointler:

- `GET /couriers?page=&size=&availability=&approvalStatus=&vehicleType=&regionId=&search=`
- `GET /couriers/available`
- `GET /couriers/me`
- `GET /couriers/{id}`
- `PATCH /couriers/me/availability`
- `POST /couriers/{id}/approve`
- `POST /couriers/{id}/reject`
- `POST /couriers/{id}/block`
- `POST /couriers/me/location`
- `GET /couriers/{id}/assignments?page=&size=&status=`

## Siparis, atama ve durum gecmisi

Gerekli data:

- `Order`: `id`, `orderCode`, `branchId`, `branchName`, `restaurantId`, `restaurantName`, `customerName`, `customerPhone`, `customerAddress`, `customerLatitude`, `customerLongitude`, `orderAmount`, `deliveryFee`, `totalAmount`, `paymentCollectionType`, `priority`, `notes`, `status`, `statusHistory`, `activeAssignment`, `submittedAt`, `createdAt`, `updatedAt`
- `Order.status`: `CREATED`, `READY_FOR_DISPATCH`, `ASSIGNED`, `ACCEPTED`, `PICKED_UP`, `DELIVERED`, `CANCELLED`, `FAILED`
- `StatusHistoryEntry`: `id`, `orderId`, `oldStatus`, `newStatus`, `actorUserId`, `actorName`, `note`, `occurredAt`
- `Assignment`: `id`, `orderId`, `orderCode`, `courierId`, `courierName`, `courierPhone`, `courierVehicleType`, `status`, `assignedAt`, `acceptedAt`, `pickedUpAt`, `deliveredAt`, `failedAt`, `cancelledAt`, `failureReason`, `restaurantName`, `branchName`, `customerAddress`, `orderAmount`, `deliveryFee`, `paymentCollectionType`, `notes`, `customerName`, `customerPhone`

Endpointler:

- `GET /orders?page=&size=&status=&branchId=&restaurantId=&search=&startDate=&endDate=&priority=`
- `GET /orders/{id}`
- `POST /orders`
- `PUT /orders/{id}`
- `POST /orders/{id}/submit`
- `POST /orders/{id}/cancel`
- `GET /orders/{id}/history`
- `GET /orders/ready-for-dispatch`
- `POST /orders/{orderId}/assign/{courierId}`
- `POST /assignments/{assignmentId}/reassign`
- `POST /assignments/{assignmentId}/accept`
- `POST /assignments/{assignmentId}/reject`
- `POST /assignments/{assignmentId}/pickup`
- `POST /assignments/{assignmentId}/deliver`
- `POST /assignments/{assignmentId}/fail`
- `GET /assignments/me`
- `GET /assignments/active`

## Komisyon ve rapor

Gerekli data:

- `Commission`: `id`, `courierId`, `courierName`, `orderId`, `orderCode`, `amount`, `rate`, `netAmount`, `status`, `period`, `paidAt`, `createdAt`
- `DashboardStats`: `todayOrders`, `readyForDispatch`, `activeDeliveries`, `delivered`, `failed`, `cancelled`, `activeCouriers`, `averageDeliveryMinutes`
- `AdminDashboardStats`: `totalRestaurants`, `totalBranches`, `totalCouriers`, `activeCouriers`, `pendingApprovalCouriers`, `todayDeliveries`, `totalCommission`, `failedDeliveries`
- Kurye performans satiri: `courierId`, `courierName`, `vehicleType`, `rating`, `totalAssignments`, `deliveredCount`, `failedCount`, `avgDeliveryMinutes`

Endpointler:

- `GET /commissions?page=&size=&courierId=&status=&period=`
- `GET /commissions/{id}`
- `POST /commissions/{id}/pay`
- `GET /commissions/me`
- `GET /commissions/me/summary`
- `GET /reports/manager/dashboard`
- `GET /reports/restaurant/dashboard?branchId=`
- `GET /reports/admin/dashboard`
- `GET /reports/deliveries?startDate=&endDate=&restaurantId=&branchId=`
- `GET /reports/courier-performance?startDate=&endDate=`

## POS verileri

Bu kisim daha once tamamen frontend mock/local state uzerindeydi. Backend kalici hale getirmeli.

Gerekli data:

- `PosCategory`: `id`, `name`, `icon`
- `PosProduct`: `id`, `name`, `categoryId`, `price`, `imageUrl`, `description`, `isAvailable`, `isFavorite`
- `PosTable`: `id`, `name`, `status`, `capacity`, `activeCustomerCount`, `startTime`, `items`, `waitMinutes`
- `PosCustomer`: `id`, `name`, `phone`, `address`, `region`
- `PosPickupOrder`: `id`, `customerName`, `customerPhone`, `takeawayPerson`, `items`, `notes`, `prepTimeMinutes`, `pickupCode`, `status`, `paymentType`, `createdAt`, `subtotal`, `discount`, `total`
- `PosCartItem`: `productId`, `productName`, `quantity`, `unitPrice`, `totalPrice`, `note`

Endpointler:

- `GET /pos/categories?branchId=`
- `GET /pos/products?branchId=`
- `GET /pos/tables?branchId=`
- `PUT /pos/tables` body: `{ "branchId": 1, "tables": [] }`
- `GET /pos/customers?branchId=`
- `GET /pos/pickup-orders?branchId=`
- `PUT /pos/pickup-orders` body: `{ "branchId": 1, "pickupOrders": [] }`

## WebSocket/STOMP olaylari

Frontend su destination'lara abone olabiliyor:

- `/topic/orders/ready`
- `/topic/orders/status`
- `/topic/assignments`
- `/topic/couriers/location`
- `/user/queue/assignments`

Event payloadlari `src/types/api.ts` icindeki `OrderStatusEvent`, `AssignmentEvent`, `CourierLocationEvent` alanlariyla uyumlu olmali.
