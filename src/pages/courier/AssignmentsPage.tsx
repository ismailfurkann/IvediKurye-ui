import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Clipboard, DollarSign, User, Calendar } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { assignmentsApi } from '../../api/assignments';
import { formatCurrency, formatDateTime } from '../../utils/format';

export default function CourierAssignments() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('ALL');
  
  const courierId = user?.courierId;

  // Query my assignment history
  const { data, isLoading } = useQuery({
    queryKey: ['assignments', 'me', courierId, filter],
    queryFn: () => assignmentsApi.getMy({ status: filter === 'ALL' ? undefined : filter }),
    enabled: !!courierId,
  });

  const list = data?.content || [];

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 'Teslim Edildi';
      case 'FAILED': return 'Başarısız';
      case 'REJECTED': return 'Reddedildi';
      case 'CANCELLED': return 'İptal Edildi';
      case 'PENDING': return 'Bekliyor';
      case 'ACCEPTED': return 'Kabul Edildi';
      case 'PICKED_UP': return 'Teslim Alındı';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED': return '#10B981';
      case 'FAILED':
      case 'REJECTED':
      case 'CANCELLED': return '#EF4444';
      default: return '#F59E0B';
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
        <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0a1d39' }}>Görev Geçmişi</h2>
        <p style={{ fontSize: '11px', color: '#64748b', marginTop: 2 }}>Şimdiye kadar aldığınız tüm teslimat görevleri</p>
      </header>

      {/* Content */}
      <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        {/* Simple Filter Toggle */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
          {['ALL', 'DELIVERED', 'FAILED', 'REJECTED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '11.5px',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                background: filter === f ? 'var(--accent)' : '#e2e8f0',
                color: filter === f ? '#fff' : '#475569'
              }}
            >
              {f === 'ALL' ? 'Tümü' : f === 'DELIVERED' ? 'Teslim Edilenler' : f === 'FAILED' ? 'Başarısızlar' : 'Reddedilenler'}
            </button>
          ))}
        </div>

        {isLoading ? (
          [1, 2].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 100 }} />
          ))
        ) : list.length === 0 ? (
          <div className="card" style={{ padding: '40px 20px', textAlign: 'center', background: '#fff' }}>
            <div style={{ fontSize: '32px', marginBottom: 12 }}>📦</div>
            <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Görev bulunamadı</h4>
            <p style={{ fontSize: '11.5px', color: '#64748b', marginTop: 4 }}>Bu kriterlerle eşleşen geçmiş bir teslimat göreviniz bulunmuyor.</p>
          </div>
        ) : (
          list.map((a) => (
            <div key={a.id} className="card" style={{ padding: '14px', background: '#fff', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)' }}>#{a.orderCode}</span>
                <span style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  color: getStatusColor(a.status),
                  background: getStatusColor(a.status) + '15',
                  padding: '2px 8px',
                  borderRadius: '10px'
                }}>{getStatusLabel(a.status)}</span>
              </div>

              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0a1d39' }}>{a.restaurantName}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: 2 }}>{a.branchName}</div>
              
              <div style={{
                borderTop: '1px solid #f1f5f9',
                marginTop: '10px',
                paddingTop: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: '#475569'
              }}>
                <span>💰 Tutar: <b>{formatCurrency(a.orderAmount || 0)}</b></span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} /> {formatDateTime(a.assignedAt || '').split(' ')[0]}
                </span>
              </div>

              {a.failureReason && (
                <div style={{ background: '#FEF2F2', color: '#EF4444', padding: '6px 8px', borderRadius: '4px', fontSize: '11px', marginTop: 8 }}>
                  💬 Gerekçe: {a.failureReason}
                </div>
              )}
            </div>
          ))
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
        
        <NavLink to="/courier/assignments" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>
          <Clipboard size={18} />
          <span>Görevler</span>
        </NavLink>
        
        <NavLink to="/courier/earnings" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <DollarSign size={18} />
          <span>Kazanç</span>
        </NavLink>
        
        <NavLink to="/courier/profile" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <User size={18} />
          <span>Profil</span>
        </NavLink>
      </nav>
    </div>
  );
}

