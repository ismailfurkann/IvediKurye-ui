import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Store, GitBranch, MapPin, Users,
  DollarSign, LogOut, Bell, BarChart3
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useRealtimeStore } from '../stores/realtimeStore';
import NotificationDropdown from '../components/common/NotificationDropdown';
import WSStatusBar from '../components/common/WSStatusBar';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const { notifications } = useRealtimeStore();
  const unread = notifications.filter(n => !n.read).length;
  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.fullName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'PA';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">9</div>
          <div>
            <div className="sidebar-logo-text">ivedi</div>
            <div className="sidebar-logo-sub">Admin Panel</div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Genel</div>
          <NavLink to="/admin/dashboard" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={17} /> Genel Bakış
          </NavLink>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Yönetim</div>
          <NavLink to="/admin/users" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Users size={17} /> Kullanıcı Yönetimi
          </NavLink>
          <NavLink to="/admin/restaurants" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Store size={17} /> Restoran Yönetimi
          </NavLink>
          <NavLink to="/admin/branches" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <GitBranch size={17} /> Şube Yönetimi
          </NavLink>
          <NavLink to="/admin/regions" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <MapPin size={17} /> Bölgeler
          </NavLink>
          <NavLink to="/admin/couriers" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <Users size={17} /> Kurye Yönetimi
          </NavLink>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Finans</div>
          <NavLink to="/admin/commissions" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <DollarSign size={17} /> Komisyonlar
          </NavLink>
          <NavLink to="/admin/reports" className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}>
            <BarChart3 size={17} /> Raporlar
          </NavLink>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={handleLogout} title="Çıkış Yap">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.fullName}</div>
              <div className="sidebar-user-role" style={{ color: '#FF5722', fontSize: '10px' }}>Süper Admin</div>
            </div>
            <LogOut size={14} color="#6B7280" />
          </div>
        </div>
      </aside>

      <div className="main-content">
        <WSStatusBar />
        <header className="topbar">
          <div className="topbar-title">Admin Paneli</div>
          <div className="topbar-spacer" />
          <div className="topbar-actions" style={{ position: 'relative' }}>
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
