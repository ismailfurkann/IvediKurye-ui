# FRONTEND LINT GAP

Initial command: `npm.cmd run lint`

Initial result: 26 errors, 11 warnings.

## React hooks / effect içinde setState

### `src/pages/admin/BranchesPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: `useEffect(() => { load(); }, ...)` içinde `load` fonksiyonu state set ediyordu.
- Düzeltme: API fetch React Query `useQuery` yapısına taşınacak; branch listesi query data’dan türetilecek.

### `src/pages/admin/CommissionsPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: İlk yükleme effect’i commission listesini state’e kopyalıyordu.
- Düzeltme: Commission listesi React Query ile okunacak, ödeme sonrası query refetch yapılacak.

### `src/pages/admin/CourierDetailPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: Route param ile detail fetch effect’i manuel state dolduruyordu.
- Düzeltme: Detail ve assignment query’leri `enabled: Boolean(id)` ile React Query’ye taşınacak.

### `src/pages/admin/CouriersPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: Search/filter değişince effect içinde courier listesi state’e yazılıyordu.
- Düzeltme: Filter değerleri query key’e alınacak.

### `src/pages/admin/RegionsPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: Region listesi ve client-side filter effect ile state’e yazılıyordu.
- Düzeltme: Backend listesi React Query, filtered liste `useMemo`.

### `src/pages/admin/RestaurantsPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: Restaurant listesi effect ile state’e yazılıyordu.
- Düzeltme: React Query.

### `src/pages/admin/RestaurantDetailPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: Restaurant/branch/order detail effect ile state’e yazılıyordu.
- Düzeltme: Route param güvenli React Query.

### `src/pages/admin/UserManagementPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: User list, lookup ve branch listeleri effect ile state’e yazılıyordu.
- Düzeltme: Ayrı React Query’ler.

### `src/pages/manager/DispatchPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: İlk pending order effect içinde seçiliyordu.
- Düzeltme: `currentSelectedOrder` derived value.

### `src/pages/restaurant/RestaurantPosPage.tsx`
- Rule: `react-hooks/set-state-in-effect`
- Sebep: POS backend tables/pickupOrders query data’sı local state’e kopyalanıyor, URL param effect’i state set ediyor, selected backend order formu effect ile overwrite ediyordu.
- Düzeltme: Backend listeleri derived current values; URL param initial state; selected form overwrite effect kaldırıldı.

## Render içinde component tanımı

### `src/pages/admin/ReportsPage.tsx`
- Rule: `react-hooks/static-components`
- Sebep: `SortTh` componenti render içinde tanımlanıp JSX component olarak kullanılıyordu.
- Düzeltme: Component yerine `renderSortTh` helper fonksiyonu.

## Unused import/variable
- Önceki build fazında temizlenmişti; bu lint fazında yeni unused hatası kalmadı.

## Explicit any

### `src/pages/admin/BranchesPage.tsx`, `RegionsPage.tsx`, `RestaurantsPage.tsx`, `RestaurantDetailPage.tsx`
- Rule: `@typescript-eslint/no-explicit-any`
- Sebep: Dynamic form field access için `(form as any)[key]`.
- Düzeltme: Typed form object ve `keyof` field metadata.

### `src/pages/manager/ActiveDeliveriesPage.tsx`, `DispatchPage.tsx`
- Rule: `@typescript-eslint/no-explicit-any`
- Sebep: Mutation error parametreleri `any`.
- Düzeltme: `unknown`, `ApiError`, `getApiErrorMessage`.

## Exhaustive deps warnings
- Sebep: Effect içinde `load` fonksiyonlarının dependency olarak eksik kalması ve query data array fallback’lerinin her render’da yeni array üretmesi.
- Düzeltme: Effectler React Query’ye taşındı; fallback array’ler `useMemo` ile sabitlendi.

## Unsafe optional access
- Lint çıktısında ayrı unsafe optional access hatası yoktu.

## Duplicate code
- Lint çıktısında duplicate code kuralı yoktu.

## Style object sorunları
- Önceki build fazındaki duplicate style key ve `justifyCenter` hataları zaten düzeltilmişti.

## React Compiler uyumsuzlukları
- Ana uyumsuzluklar `set-state-in-effect` ve `static-components` idi; tamamı düzeltildi.
