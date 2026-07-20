import { useQuery } from '@tanstack/react-query';
import {
  ShoppingBag, CheckCircle, Truck,
  Bell, Radio, Compass
} from 'lucide-react';
import { reportsApi } from '../../api/reports';
import { couriersApi } from '../../api/couriers';
import { useRealtimeStore } from '../../stores/realtimeStore';

export default function ManagerDashboard() {
  const { notifications } = useRealtimeStore();

  // Fetch Dashboard Stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['manager', 'dashboard', 'stats'],
    queryFn: () => reportsApi.getManagerDashboard(),
    refetchInterval: 10000,
  });

  // Fetch Couriers for map locations
  const { data: couriersData, isLoading: couriersLoading } = useQuery({
    queryKey: ['couriers', 'locations'],
    queryFn: () => couriersApi.getAll({ approvalStatus: 'APPROVED' }),
    refetchInterval: 10000,
  });

  const couriersList = couriersData?.content || [];
  const couriersWithLocation = couriersList.filter(c => c.lastLocationLat != null && c.lastLocationLng != null);

  if (statsLoading || couriersLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="skeleton-title skeleton" style={{ width: '200px' }} />
        <div className="stats-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 100 }} />
          ))}
        </div>
        <div className="skeleton skeleton-card" style={{ height: 400 }} />
      </div>
    );
  }

  const getVehicleEmoji = (type: string) => {
    switch (type) {
      case 'MOTORBIKE': return '🏍️';
      case 'BICYCLE': return '🚲';
      case 'CAR': return '🚗';
      case 'WALKING': return '🚶';
      default: return '🏍️';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>Genel Bakış</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Platform geneli günlük canlı operasyon metrikleri ve kurye takibi</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FFF3F0', color: 'var(--accent)' }}>
            <ShoppingBag size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.todayOrders || 0}</div>
            <div className="stat-label">Bugünkü Sipariş</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#EFF6FF', color: '#3B82F6' }}>
            <Radio size={22} className="badge-ready" style={{ animation: 'pulse-ready 1.5s infinite' }} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.readyForDispatch || 0}</div>
            <div className="stat-label">Atama Bekleyen</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FFF7ED', color: '#F97316' }}>
            <Truck size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.activeDeliveries || 0}</div>
            <div className="stat-label">Aktif Teslimat</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ECFDF5', color: '#10B981' }}>
            <CheckCircle size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.delivered || 0}</div>
            <div className="stat-label">Tamamlanan</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map + Event Ticker */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(280px, 320px)', gap: '20px', alignItems: 'start' }}>
        
        {/* Realtime HTML/SVG Map: Bulletproof, lag-free, stunning radar UI! */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface-2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <Compass size={18} color="var(--accent)" /> Canlı Kurye & Operasyon Haritası
            </div>
            <span style={{ fontSize: '11px', color: '#10B981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              ● Radar Aktif
            </span>
          </div>

          {/* Interactive Radar Grid Canvas */}
          <div style={{
            height: '420px',
            background: '#0a1d39',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* SVG radar circles & coordinates overlay */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
              <circle cx="50%" cy="50%" r="80" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="1" />
              <circle cx="50%" cy="50%" r="160" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="1" />
              <circle cx="50%" cy="50%" r="240" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="1" />
              <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(16, 185, 129, 0.03)" strokeWidth="1" />
              <line x1="50%" y1="0" x2="50%" y2="100%" stroke="rgba(16, 185, 129, 0.03)" strokeWidth="1" />
            </svg>

            {/* Radar sweep light effect */}
            <div style={{
              position: 'absolute',
              width: '150%',
              height: '150%',
              background: 'conic-gradient(from 0deg at 50% 50%, rgba(16, 185, 129, 0.08) 0deg, transparent 90deg)',
              animation: 'radar-sweep 8s linear infinite',
              pointerEvents: 'none',
              transformOrigin: 'center center'
            }} />

            {/* Center Anchor: Kadıköy Dispatch Center */}
            <div style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 10,
              background: 'var(--accent)',
              color: '#fff',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 800,
              boxShadow: '0 0 15px var(--accent)'
            }}>
              🏢 MERKEZ (Kadıköy)
            </div>

            {couriersWithLocation.map((c) => {
              const leftPercent = 50 + ((c.lastLocationLng || 29.02) - 29.02) * 1000;
              const topPercent = 50 - ((c.lastLocationLat || 40.98) - 40.98) * 1000;
              
              const isOffline = c.availability === 'OFFLINE';

              return (
                <div
                  key={c.id}
                  style={{
                    position: 'absolute',
                    left: `${leftPercent}%`,
                    top: `${topPercent}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 20,
                    cursor: 'pointer',
                    transition: 'left 4s ease-in-out, top 4s ease-in-out'
                  }}
                  title={`${c.fullName} (${c.availability})`}
                >
                  {/* Courier Radar Signal Wave */}
                  {!isOffline && (
                    <div style={{
                      position: 'absolute',
                      width: '32px',
                      height: '32px',
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      borderRadius: '50%',
                      background: 'rgba(16, 185, 129, 0.2)',
                      animation: 'pulse-ready 2s infinite'
                    }} />
                  )}

                  {/* Courier vehicle marker avatar */}
                  <div style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: isOffline ? '#475569' : c.availability === 'BUSY' ? '#F97316' : '#10B981',
                    border: '2.5px solid #fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                    position: 'relative'
                  }}>
                    {getVehicleEmoji(c.vehicleType)}
                  </div>
                  
                  {/* Courier tiny floating name label */}
                  <div style={{
                    position: 'absolute',
                    top: '28px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(15, 23, 42, 0.85)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    fontSize: '8.5px',
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none'
                  }}>
                    {c.fullName.split(' ')[0]}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Map Footer Info */}
          <div style={{ padding: '10px 16px', background: 'var(--surface-2)', borderTop: '1px solid var(--border)', display: 'flex', gap: 15, fontSize: '11.5px', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, background: '#10B981', borderRadius: '50%', display: 'inline-block' }} /> Müsait Kurye
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, background: '#F97316', borderRadius: '50%', display: 'inline-block' }} /> Aktif Teslimatta
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, background: '#475569', borderRadius: '50%', display: 'inline-block' }} /> Çevrimdışı
            </div>
          </div>
        </div>

        {/* Live Event Ticker (WebSocket Broadcaster Ticker) */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '490px', padding: '16px' }}>
          <div style={{
            fontSize: '12px',
            textTransform: 'uppercase',
            fontWeight: 700,
            letterSpacing: '0.05em',
            color: 'var(--text-secondary)',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}>
            <Bell size={13} color="var(--accent)" /> Canlı İşlem Akışı
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-muted)', fontSize: '12.5px', marginTop: 40 }}>
                Henüz canlı aktivite sinyali alınmadı.
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  style={{
                    padding: '10px 12px',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{notif.title}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      {new Date(notif.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{notif.message}</div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Embedded radar sweeping animation in header */}
      <style>{`
        @keyframes radar-sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}


