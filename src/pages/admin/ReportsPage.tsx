import { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Package,
  CheckCircle, XCircle, Clock, Star, Bike, Car, Truck,
  Users, Store, DollarSign, Activity
} from 'lucide-react';
import { reportsApi } from '../../api/reports';
import type { AdminDashboardStats, CourierPerformance } from '../../types/api';

export default function AdminReportsPage() {
  const [perf, setPerf] = useState<CourierPerformance[]>([]);
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<keyof CourierPerformance>('deliveredCount');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const today = new Date().toISOString().slice(0, 10);
        const [perfData, statsData] = await Promise.all([
          reportsApi.getCourierPerformance({ startDate: today, endDate: today }),
          reportsApi.getAdminDashboard(),
        ]);
        setPerf(perfData);
        setStats(statsData);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const sorted = [...perf].sort((a, b) => {
    const av = a[sortKey] as number;
    const bv = b[sortKey] as number;
    return sortDir === 'desc' ? bv - av : av - bv;
  });

  const toggleSort = (key: keyof CourierPerformance) => {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const totalDeliveries = perf.reduce((s, p) => s + p.deliveredCount, 0);
  const totalFailed = perf.reduce((s, p) => s + p.failedCount, 0);
  const successRate = totalDeliveries + totalFailed > 0
    ? ((totalDeliveries / (totalDeliveries + totalFailed)) * 100).toFixed(1)
    : '0';
  const avgRating = perf.length > 0
    ? (perf.reduce((s, p) => s + (p.rating || 0), 0) / perf.length).toFixed(2)
    : '0';

  const vehicleIcon = (type: string) => {
    if (type === 'CAR') return <Car size={14} />;
    if (type === 'BICYCLE') return <Bike size={14} />;
    return <Truck size={14} />;
  };

  const vehicleLabel: Record<string, string> = {
    MOTORBIKE: 'Motosiklet', CAR: 'Otomobil', BICYCLE: 'Bisiklet', WALKING: 'Yaya'
  };

  // Vehicle distribution
  const vehicleDist = perf.reduce((acc, p) => {
    acc[p.vehicleType] = (acc[p.vehicleType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const renderSortTh = (col: keyof CourierPerformance, label: string) => (
    <th onClick={() => toggleSort(col)} style={{
      padding: '10px 14px', textAlign: 'left', color: sortKey === col ? '#6366F1' : '#6B7280',
      fontWeight: 500, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5,
      cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap'
    }}>
      {label} {sortKey === col ? (sortDir === 'desc' ? '↓' : '↑') : ''}
    </th>
  );

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: '#6B7280' }}>Yükleniyor...</div>;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <BarChart3 size={22} color="#6366F1" /> Performans Raporları
        </h1>
        <p style={{ color: '#9CA3AF', margin: '4px 0 0', fontSize: 13 }}>
          Platform geneli istatistikler ve kurye performans analizi
        </p>
      </div>

      {/* Platform Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: 'Toplam Restoran', value: stats?.totalRestaurants || 0, color: '#6366F1', icon: <Store size={18} />, sub: `${stats?.totalBranches || 0} şube` },
          { label: 'Toplam Kurye', value: stats?.totalCouriers || 0, color: '#10B981', icon: <Users size={18} />, sub: `${stats?.activeCouriers || 0} müsait` },
          { label: 'Teslim Başarı Oranı', value: `%${successRate}`, color: '#06B6D4', icon: <TrendingUp size={18} />, sub: `${totalDeliveries} teslim / ${totalFailed} başarısız` },
          { label: 'Platform Komisyonu', value: `₺${(stats?.totalCommission || 0).toFixed(0)}`, color: '#F59E0B', icon: <DollarSign size={18} />, sub: 'Toplam kesinti' },
        ].map((s, i) => (
          <div key={i} style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 12, padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 9, background: s.color + '22', color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, color: '#F1F5F9' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Two column: Delivery stats + Vehicle dist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>

        {/* Delivery Stats */}
        <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Activity size={16} color="#6366F1" />
            <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Teslimat Özeti</span>
          </div>
          {[
            { label: 'Toplam Sipariş', value: perf.reduce((s, p) => s + p.totalAssignments, 0), color: '#6366F1', icon: <Package size={16} /> },
            { label: 'Teslim Edildi', value: totalDeliveries, color: '#10B981', icon: <CheckCircle size={16} /> },
            { label: 'Başarısız', value: totalFailed, color: '#EF4444', icon: <XCircle size={16} /> },
            { label: 'Ort. Teslimat Süresi', value: `${Math.round(perf.filter(p => p.avgDeliveryMinutes > 0).reduce((s, p) => s + p.avgDeliveryMinutes, 0) / Math.max(perf.filter(p => p.avgDeliveryMinutes > 0).length, 1))} dk`, color: '#06B6D4', icon: <Clock size={16} /> },
            { label: 'Ortalama Kurye Puanı', value: `${avgRating} ★`, color: '#F59E0B', icon: <Star size={16} fill="#F59E0B" /> },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', marginBottom: 6, background: '#0a1d39', borderRadius: 9 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ color: item.color }}>{item.icon}</div>
                <span style={{ color: '#9CA3AF', fontSize: 13 }}>{item.label}</span>
              </div>
              <span style={{ fontWeight: 700, color: item.color, fontSize: 15 }}>{item.value}</span>
            </div>
          ))}
        </div>

        {/* Vehicle Distribution */}
        <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Bike size={16} color="#6366F1" />
            <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Araç Dağılımı</span>
          </div>
          {Object.entries(vehicleDist).map(([type, count]) => {
            const pct = Math.round((count / perf.length) * 100);
            const colors: Record<string, string> = { MOTORBIKE: '#F59E0B', CAR: '#6366F1', BICYCLE: '#10B981', WALKING: '#06B6D4' };
            const color = colors[type] || '#6B7280';
            return (
              <div key={type} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#9CA3AF' }}>
                    <span style={{ color }}>{vehicleIcon(type)}</span>
                    {vehicleLabel[type] || type}
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color }}>{count} kurye (%{pct})</span>
                </div>
                <div style={{ height: 8, background: '#374151', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}

          {/* Approval breakdown */}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #374151' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#9CA3AF', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Onay Durumu Dağılımı</div>
            {stats && [
              { label: 'Onaylı', value: stats.totalCouriers - stats.pendingApprovalCouriers, color: '#10B981' },
              { label: 'Bekleyen', value: stats.pendingApprovalCouriers, color: '#F59E0B' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: '#9CA3AF' }}>{item.label}</span>
                <span style={{ fontWeight: 600, color: item.color }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Courier Performance Table */}
      <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #374151', display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={15} color="#6366F1" />
          <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Kurye Performans Tablosu</span>
          <span style={{ background: '#374151', color: '#9CA3AF', borderRadius: 20, padding: '1px 8px', fontSize: 11 }}>{perf.length} kurye</span>
          <span style={{ marginLeft: 'auto', color: '#6B7280', fontSize: 12 }}>Başlığa tıklayarak sırala</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#0a1d39' }}>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#6B7280', fontWeight: 500, fontSize: 11, textTransform: 'uppercase' }}>Kurye</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#6B7280', fontWeight: 500, fontSize: 11, textTransform: 'uppercase' }}>Araç</th>
                {renderSortTh('rating', 'Puan')}
                {renderSortTh('totalAssignments', 'Toplam Atama')}
                {renderSortTh('deliveredCount', 'Teslim')}
                {renderSortTh('failedCount', 'Başarısız')}
                {renderSortTh('avgDeliveryMinutes', 'Ort. Süre')}
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#6B7280', fontWeight: 500, fontSize: 11, textTransform: 'uppercase' }}>Başarı Oranı</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, idx) => {
                const successPct = c.deliveredCount + c.failedCount > 0
                  ? ((c.deliveredCount / (c.deliveredCount + c.failedCount)) * 100)
                  : 100;
                return (
                  <tr key={c.courierId} style={{ borderTop: '1px solid #374151' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#132f5c')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {idx < 3 && (
                          <span style={{ fontSize: 16 }}>
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                          </span>
                        )}
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 13, fontWeight: 700, flexShrink: 0
                        }}>
                          {c.courierName.charAt(0)}
                        </div>
                        <span style={{ fontWeight: 600 }}>{c.courierName}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#9CA3AF', fontSize: 12 }}>
                        {vehicleIcon(c.vehicleType)}
                        {vehicleLabel[c.vehicleType] || c.vehicleType}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Star size={13} color="#F59E0B" fill="#F59E0B" />
                        <span style={{ fontWeight: 600 }}>{c.rating?.toFixed(1) || '—'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{c.totalAssignments}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ color: '#10B981', fontWeight: 700 }}>{c.deliveredCount}</span>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ color: c.failedCount > 0 ? '#EF4444' : '#6B7280', fontWeight: 600 }}>{c.failedCount}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#9CA3AF' }}>
                      {c.avgDeliveryMinutes > 0 ? `${c.avgDeliveryMinutes} dk` : '—'}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 60, height: 6, background: '#374151', borderRadius: 4, overflow: 'hidden', flexShrink: 0 }}>
                          <div style={{
                            height: '100%', borderRadius: 4,
                            width: `${successPct}%`,
                            background: successPct >= 90 ? '#10B981' : successPct >= 70 ? '#F59E0B' : '#EF4444',
                            transition: 'width 0.6s ease'
                          }} />
                        </div>
                        <span style={{
                          fontSize: 12, fontWeight: 700,
                          color: successPct >= 90 ? '#10B981' : successPct >= 70 ? '#F59E0B' : '#EF4444'
                        }}>
                          %{successPct.toFixed(0)}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}






