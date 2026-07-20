import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { GitBranch, KeyRound, LayoutDashboard, LogOut, ShoppingBag, Users } from 'lucide-react';
import WSStatusBar from '../components/common/WSStatusBar';
import { useAuth } from '../hooks/useAuth';

export default function RestaurantLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.role === 'RESTAURANT_OWNER';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F1F5F9' }}>
      <WSStatusBar />
      <header className="topbar" style={{ borderBottom: '1px solid #E2E8F0' }}>
        <div className="topbar-title">Restoran Paneli</div>
        <nav style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {isOwner && (
            <>
              <NavLink to="/restaurant/dashboard" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}><LayoutDashboard size={15} /> Dashboard</NavLink>
              <NavLink to="/restaurant/orders" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}><ShoppingBag size={15} /> Siparişler</NavLink>
              <NavLink to="/restaurant/staff" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}><Users size={15} /> Personel Yönetimi</NavLink>
              <NavLink to="/restaurant/branches" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}><GitBranch size={15} /> Şubelerim</NavLink>
            </>
          )}
          <NavLink to="/change-password" className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}><KeyRound size={15} /> Şifre</NavLink>
          <button className="btn btn-sm btn-secondary" onClick={handleLogout}><LogOut size={15} /> Çıkış</button>
        </nav>
      </header>
      <main style={{ flex: 1, overflow: 'auto', padding: isOwner ? 20 : 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
