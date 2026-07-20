import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useRealtime } from './hooks/useRealtime';

// Layouts
import RestaurantLayout from './layouts/RestaurantLayout';
import ManagerLayout from './layouts/ManagerLayout';
import CourierLayout from './layouts/CourierLayout';
import AdminLayout from './layouts/AdminLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ChangePasswordPage from './pages/auth/ChangePasswordPage';
import UnauthorizedPage from './pages/auth/UnauthorizedPage';

// Restaurant Pages
import RestaurantDashboard from './pages/restaurant/DashboardPage';
import RestaurantOrders from './pages/restaurant/OrdersPage';
import RestaurantNewOrder from './pages/restaurant/NewOrderPage';
import RestaurantOrderDetail from './pages/restaurant/OrderDetailPage';

// Manager Pages
import ManagerDashboard from './pages/manager/DashboardPage';
import ManagerDispatch from './pages/manager/DispatchPage';
import ManagerActive from './pages/manager/ActiveDeliveriesPage';
import ManagerOrders from './pages/manager/OrdersPage';
import ManagerCouriers from './pages/manager/CouriersPage';

// Courier Pages
import CourierHome from './pages/courier/HomePage';
import CourierAssignments from './pages/courier/AssignmentsPage';
import CourierProfile from './pages/courier/ProfilePage';
import CourierEarnings from './pages/courier/EarningsPage';

// Admin Pages
import AdminDashboard from './pages/admin/DashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import AdminRestaurants from './pages/admin/RestaurantsPage';
import AdminRestaurantDetail from './pages/admin/RestaurantDetailPage';
import AdminBranches from './pages/admin/BranchesPage';
import AdminRegions from './pages/admin/RegionsPage';
import AdminCouriers from './pages/admin/CouriersPage';
import AdminCourierDetail from './pages/admin/CourierDetailPage';
import AdminCommissions from './pages/admin/CommissionsPage';
import AdminReports from './pages/admin/ReportsPage';

function RealtimeProvider({ children }: { children: React.ReactNode }) {
  useRealtime();
  return <>{children}</>;
}

function AuthGuard({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, user, authReady, mustChangePassword } = useAuth();
  if (!authReady) return <div className="page-loading">Yükleniyor...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (mustChangePassword && window.location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
}

function RoleRedirect() {
  const { user, isAuthenticated, authReady, mustChangePassword } = useAuth();
  if (!authReady) return <div className="page-loading">Yükleniyor...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (mustChangePassword) return <Navigate to="/change-password" replace />;
  switch (user?.role) {
    case 'PLATFORM_ADMIN': return <Navigate to="/admin/dashboard" replace />;
    case 'PLATFORM_MANAGER': return <Navigate to="/manager/dispatch" replace />;
    case 'RESTAURANT_OWNER':
    case 'RESTAURANT_STAFF': return <Navigate to="/restaurant/orders" replace />;
    case 'COURIER': return <Navigate to="/courier/home" replace />;
    default: return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <RealtimeProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/change-password" element={
          <AuthGuard>
            <ChangePasswordPage />
          </AuthGuard>
        } />

        {/* Root redirect */}
        <Route path="/" element={<RoleRedirect />} />

        {/* Restaurant Panel */}
        <Route path="/restaurant" element={
          <AuthGuard allowedRoles={['RESTAURANT_OWNER', 'RESTAURANT_STAFF']}>
            <RestaurantLayout />
          </AuthGuard>
        }>
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="dashboard" element={<RestaurantDashboard />} />
          <Route path="branches" element={
            <AuthGuard allowedRoles={['RESTAURANT_OWNER']}>
              <AdminBranches />
            </AuthGuard>
          } />
          <Route path="staff" element={
            <AuthGuard allowedRoles={['RESTAURANT_OWNER']}>
              <UserManagementPage />
            </AuthGuard>
          } />
          <Route path="pos" element={<RestaurantOrders />} />
          <Route path="orders" element={<RestaurantOrders />} />
          <Route path="orders/new" element={<RestaurantNewOrder />} />
          <Route path="orders/:id" element={<RestaurantOrderDetail />} />
        </Route>

        {/* Manager Panel */}
        <Route path="/manager" element={
          <AuthGuard allowedRoles={['PLATFORM_MANAGER', 'PLATFORM_ADMIN']}>
            <ManagerLayout />
          </AuthGuard>
        }>
          <Route index element={<Navigate to="dispatch" replace />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="dispatch" element={<ManagerDispatch />} />
          <Route path="active" element={<ManagerActive />} />
          <Route path="orders" element={<ManagerOrders />} />
          <Route path="couriers" element={<ManagerCouriers />} />
          <Route path="users" element={<UserManagementPage />} />
        </Route>

        {/* Courier Panel */}
        <Route path="/courier" element={
          <AuthGuard allowedRoles={['COURIER']}>
            <CourierLayout />
          </AuthGuard>
        }>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<CourierHome />} />
          <Route path="assignments" element={<CourierAssignments />} />
          <Route path="profile" element={<CourierProfile />} />
          <Route path="earnings" element={<CourierEarnings />} />
        </Route>

        {/* Admin Panel */}
        <Route path="/admin" element={
          <AuthGuard allowedRoles={['PLATFORM_ADMIN']}>
            <AdminLayout />
          </AuthGuard>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="restaurants/:id" element={<AdminRestaurantDetail />} />
          <Route path="restaurants/:restaurantId/branches" element={<AdminBranches />} />
          <Route path="branches" element={<AdminBranches />} />
          <Route path="regions" element={<AdminRegions />} />
          <Route path="couriers" element={<AdminCouriers />} />
          <Route path="couriers/:id" element={<AdminCourierDetail />} />
          <Route path="commissions" element={<AdminCommissions />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RealtimeProvider>
  );
}
