import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Clipboard, DollarSign, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { commissionsApi } from '../../api/commissions';
import { formatCurrency, formatDateTime } from '../../utils/format';

export default function CourierEarnings() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('2026-06');
  
  const courierId = user?.courierId;

  // Query Summary
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['commissions', 'summary', courierId, period],
    queryFn: () => commissionsApi.getMySummary({ period }),
    enabled: !!courierId,
  });

  // Query Commission List
  const { data: listData, isLoading: listLoading } = useQuery({
    queryKey: ['commissions', 'me', 'list', courierId, period],
    queryFn: () => commissionsApi.getMy({ period }),
    enabled: !!courierId,
  });

  const commissions = listData?.content || [];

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 800, color: '#0a1d39' }}>Hakediş & Kazanç</h2>
            <p style={{ fontSize: '11px', color: '#64748b', marginTop: 2 }}>Kazandığınız kurye komisyon hakediş detayları</p>
          </div>
          
          {/* Period Selector */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#334155',
              background: '#f8fafc',
              outline: 'none'
            }}
          >
            <option value="2026-06">Haziran 2026</option>
            <option value="2026-05">Mayıs 2026</option>
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {summaryLoading ? (
          <div className="skeleton skeleton-card" style={{ height: 100 }} />
        ) : (
          /* Stats Grid */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="card" style={{ background: '#ECFDF5', borderColor: '#A7F3D0', padding: '14px' }}>
              <div style={{ fontSize: '11px', color: '#065F46', fontWeight: 700, textTransform: 'uppercase' }}>Toplam Ödenen</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#065F46', marginTop: 4 }}>
                {formatCurrency(summary?.paidAmount || 0)}
              </div>
            </div>

            <div className="card" style={{ background: '#FFFBEB', borderColor: '#FDE68A', padding: '14px' }}>
              <div style={{ fontSize: '11px', color: '#92400E', fontWeight: 700, textTransform: 'uppercase' }}>Ödeme Bekleyen</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#92400E', marginTop: 4 }}>
                {formatCurrency(summary?.pendingAmount || 0)}
              </div>
            </div>
          </div>
        )}

        {/* Commissions Ticker list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em' }}>
            Sipariş Hakediş Geçmişi
          </div>

          {listLoading ? (
            [1, 2].map(i => (
              <div key={i} className="skeleton skeleton-card" style={{ height: 60 }} />
            ))
          ) : commissions.length === 0 ? (
            <div className="card" style={{ padding: '30px 10px', textAlign: 'center', background: '#fff' }}>
              <div style={{ fontSize: '24px', marginBottom: 6 }}>💸</div>
              <h4 style={{ fontSize: '13px', fontWeight: 700 }}>Bu dönemde kazanç kaydı yok</h4>
            </div>
          ) : (
            commissions.map((c) => (
              <div
                key={c.id}
                className="card"
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  padding: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent)' }}>#{c.orderCode}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: 2 }}>{formatDateTime(c.createdAt).split(' ')[0]}</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0a1d39' }}>{formatCurrency(c.netAmount)}</div>
                  <span style={{
                    fontSize: '9.5px',
                    fontWeight: 700,
                    color: c.status === 'PAID' ? '#10B981' : '#F59E0B',
                    background: c.status === 'PAID' ? '#ECFDF5' : '#FFFBEB',
                    padding: '1px 6px',
                    borderRadius: '8px'
                  }}>{c.status === 'PAID' ? 'Ödendi' : 'Bekliyor'}</span>
                </div>
              </div>
            ))
          )}
        </div>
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
        
        <NavLink to="/courier/earnings" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>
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

