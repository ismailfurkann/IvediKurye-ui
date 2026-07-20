# FRONTEND GAP ANALYSIS

## 1. Frontend mimarisi
- Framework: Vite + React 19.2.6 + TypeScript 6.0.2.
- Router: `react-router-dom` v6 `Routes/Route/Navigate`.
- State: Zustand (`authStore`, `branchStore`, `realtimeStore`) ve React Query.
- API client: Axios tabanlı `src/api/client.ts`.
- Auth saklama: Zustand persist ile token/auth state. Domain verisi için localStorage kullanımı tespit edilmedi.
- Form validation: `react-hook-form`, `@hookform/resolvers`, `zod`.
- WebSocket: `src/hooks/useWebSocket.ts`, STOMP + SockJS.

## 2. Tespit edilen tüm sayfalar
- Auth: Login, Unauthorized, eski Register.
- Admin: Dashboard, Restaurants, RestaurantDetail, Branches, Regions, Couriers, CourierDetail, Commissions, Reports.
- Manager: Dashboard, Dispatch, ActiveDeliveries, Orders, Couriers.
- Restaurant: Dashboard, Orders, NewOrder, OrderDetail, POS.
- Courier: Home, Assignments, Earnings, Profile.

## 3. Backend ile uyuşmayan endpointler
- API base URL eskiydi: `VITE_API_URL || http://localhost:8080/api`.
- `dispatchApi.reassign` eski `/orders/{id}/reassign` endpointini kullanıyordu.
- Courier availability body `{ availability }` gönderiyordu; backend `{ status }` bekliyor.
- Register route/API aktifti; backend public register kapalı.
- POS endpointleri Phase 6 kesinleşmediği için contract belirsiz.

## 4. Type uyuşmazlıkları
- ID alanları çoğunlukla `number` idi; backend UUID kullanıyor.
- `AuthResponse` user içeriyor varsayımı vardı; backend login response token + mustChangePassword dönebilir.
- Commission summary eski `totalPaid/totalPending` varsayımı yapıyordu.
- Courier alanları eski adlarla karışık kullanılabiliyordu.

## 5. Eksik ekranlar
- Change password zorunlu akışı yoktu.
- Admin user management yoktu.
- Manager courier user create/reset/status akışı yoktu.
- Owner staff management yoktu.

## 6. Register/public auth sorunları
- `/register` route, RegisterPage, register schema ve API wrapper aktifti.
- Login ekranında hesap oluştur linki ve hard-coded test login autofill vardı.

## 7. mustChangePassword eksikleri
- Login sonrası `mustChangePassword` kontrolü yoktu.
- Guard bypass engeli yoktu.
- `/change-password` route yoktu.

## 8. Role/route eksikleri
- Guard auth bootstrap beklemiyordu.
- Role source of truth `/auth/me` değildi.
- Sidebar/navigation role-aware user management içermiyordu.

## 9. User management eksikleri
- `src/api/users.ts` ve user management type dosyası yoktu.
- Create/reset/status işlemleri için UI yoktu.

## 10. Mock/fake/localStorage kalıntıları
- `rg -n "mock|Mock|MOCK|fake|Fake|fallback|localStorage|sessionStorage" src` sonucu uygulama içinde domain mock/fake veri bulunmadı.
- Login ekranındaki hard-coded demo hesaplar gerçek backend kullanımı için kaldırılmalıydı.

## 11. Build hataları
- Unused imports.
- Duplicate inline style keys.
- Geçersiz CSS property `justifyCenter`.
- RegisterPage Zod v4 `errorMap` uyumsuzluğu.
- UUID/number mismatch.
- Nullable string alanları.
- Eksik courier `updateProfile` wrapper.

## 12. Uygulama sırası
1. API client ve response unwrap.
2. Auth store, login, `/auth/me`, route guard.
3. Register kaldırma.
4. Change password ekranı.
5. User management wrapper/type/page.
6. Endpoint/body düzeltmeleri.
7. UUID geçiş uyumluluğu ve TypeScript build düzeltmeleri.
8. Build/lint/test doğrulaması.
