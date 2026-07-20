import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Clipboard, DollarSign, User, ShieldCheck, LogOut, Check } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { couriersApi } from '../../api/couriers';
import { APPROVAL_LABELS } from '../../utils/format';
import type { VehicleType } from '../../types/api';

export default function CourierProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const courierId = user?.courierId;

  // Query Profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['courier', 'profile', courierId],
    queryFn: () => couriersApi.getById(courierId || ''),
    enabled: !!courierId,
  });

  const { register, handleSubmit } = useForm<{ vehicleType: VehicleType }>();

  // Mutation for updating profile details
  const updateMutation = useMutation({
    mutationFn: (data: { vehicleType: VehicleType }) =>
      couriersApi.updateProfile(courierId || '', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courier', 'profile'] });
      alert('Araç profiliniz başarıyla güncellendi.');
    }
  });

  const onSubmit = (data: { vehicleType: VehicleType }) => {
    updateMutation.mutate(data);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getApprovalBadgeClass = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'badge-approved';
      case 'PENDING': return 'badge-pending';
      default: return 'badge-rejected';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <header style={{
        background: '#fff',
        padding: '16px',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0a1d39' }}>Kurye Profili</h2>
        <p style={{ fontSize: '11px', color: '#64748b', marginTop: 2 }}>Kişisel profil detayları ve onay durumunuz</p>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {isLoading ? (
          <div className="skeleton skeleton-card" style={{ height: 200 }} />
        ) : (
          <>
            {/* Profile Overview Card */}
            <div className="card" style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  background: 'var(--accent)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontWeight: 800,
                  fontSize: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(255, 87, 34, 0.2)'
                }}>
                  {profile?.fullName ? profile.fullName[0].toUpperCase() : 'K'}
                </div>
                
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0a1d39' }}>{profile?.fullName}</h3>
                
                <span className={`badge ${getApprovalBadgeClass(profile?.approvalStatus || 'PENDING')}`}>
                  {APPROVAL_LABELS[profile?.approvalStatus || 'PENDING']} Kurye
                </span>
              </div>

              {/* Info Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>E-posta</span>
                  <span style={{ fontWeight: 600 }}>{profile?.email}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Telefon</span>
                  <span style={{ fontWeight: 600 }}>{profile?.phone}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Plaka Numarası</span>
                  <span style={{ fontWeight: 600 }}>{profile?.plateNumber || 'Plakasız'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Kurye Puanı</span>
                  <span style={{ fontWeight: 700, color: '#f59e0b' }}>⭐ {profile?.rating} / 5.0</span>
                </div>
              </div>
            </div>

            {/* Vehicle Edit Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="card" style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '14px', color: '#0a1d39' }}>
                <ShieldCheck size={18} color="var(--accent)" /> Taşıt Bilgilerini Güncelle
              </div>

              <div className="form-group">
                <label className="form-label">Taşıt Tipi</label>
                <select
                  {...register('vehicleType')}
                  defaultValue={profile?.vehicleType}
                  className="form-select"
                >
                  <option value="MOTORBIKE">Motosiklet</option>
                  <option value="BICYCLE">Bisiklet</option>
                  <option value="CAR">Otomobil</option>
                  <option value="WALKING">Yaya</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={updateMutation.isPending}
                style={{ height: '44px', width: '100%', display: 'flex', justifyContent: 'center', gap: '6px', fontSize: '13px' }}
              >
                <Check size={16} /> Güncelle
              </button>
            </form>

            {/* Logout Action Button */}
            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{
                height: '48px',
                borderColor: '#fee2e2',
                color: '#ef4444',
                background: '#fff',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontWeight: 700
              }}
            >
              <LogOut size={16} /> Çıkış Yap
            </button>
          </>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '480px',
        height: '60px',
        background: '#fff',
        borderTop: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        zIndex: 100,
        boxShadow: '0 -4px 10px rgba(0,0,0,0.04)'
      }}>
        <NavLink to="/courier/home" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <Home size={18} />
          <span>Ana Sayfa</span>
        </NavLink>
        
        <NavLink to="/courier/assignments" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <Clipboard size={18} />
          <span>Görevler</span>
        </NavLink>
        
        <NavLink to="/courier/earnings" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <DollarSign size={18} />
          <span>Kazanç</span>
        </NavLink>
        
        <NavLink to="/courier/profile" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>
          <User size={18} />
          <span>Profil</span>
        </NavLink>
      </nav>
    </div>
  );
}

