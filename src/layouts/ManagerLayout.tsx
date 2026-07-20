import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Zap, Truck, ClipboardList, Users,
  LogOut, Bell
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useRealtimeStore } from '../stores/realtimeStore';
import NotificationDropdown from '../components/common/NotificationDropdown';
import WSStatusBar from '../components/common/WSStatusBar';

export default function ManagerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const { notifications, newOrderCount } = useRealtimeStore();
  const unread = notifications.filter(n => !n.read).length;

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.fullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PM';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">9</div>
          <div>
            <div className="sidebar-logo-text">ivedi</div>
            <div className="sidebar-logo-sub">Platform Manager</div>
          </div>
        </div>

        <div className="sidebar-section">
          <NavLink to="/manager/dashboard" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={17} /> Genel Bakış
          </NavLink>
          <NavLink to="/manager/dispatch" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Zap size={17} /> Dispatch
            {newOrderCount > 0 && <span className="sidebar-item-badge">{newOrderCount}</span>}
          </NavLink>
          <NavLink to="/manager/active" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Truck size={17} /> Aktif Teslimatlar
          </NavLink>
          <NavLink to="/manager/orders" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <ClipboardList size={17} /> Siparişler
          </NavLink>
          <NavLink to="/manager/users" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Users size={17} /> Kurye Yönetimi
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={handleLogout} title="Çıkış Yap">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.fullName}</div>
              <div className="sidebar-user-role" style={{ color: '#FF5722', fontSize: '10px' }}>
                {user?.role === 'PLATFORM_ADMIN' ? 'Süper Admin' : 'Platform Yöneticisi'}
              </div>
            </div>
            <LogOut size={14} color="#6B7280" />
          </div>
        </div>
      </aside>

      <div className="main-content">
        <WSStatusBar />
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="live-dot" />
            <span className="topbar-title">Manager Panel</span>
          </div>
          <div className="topbar-spacer" />
          <div className="topbar-actions" style={{ position: 'relative' }}>
            {newOrderCount > 0 && (
              <div style={{ background: '#FFF3F0', border: '1px solid #FFCCBC', borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 700, color: '#FF5722', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Zap size={13} /> {newOrderCount} yeni sipariş
              </div>
            )}
            <button className="notification-btn" onClick={() => setShowNotif(v => !v)}>
              <Bell size={18} />
              {unread > 0 && <span className="notification-badge">{unread > 9 ? '9+' : unread}</span>}
            </button>
            {showNotif && <NotificationDropdown onClose={() => setShowNotif(false)} />}
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
