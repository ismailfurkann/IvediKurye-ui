import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store, Users, ShoppingBag, CheckCircle,
  AlertTriangle, ArrowUpRight, ArrowRight, Activity,
  DollarSign, BarChart3, Zap
} from 'lucide-react';
import { couriersApi } from '../../api/couriers';
import { ordersApi } from '../../api/orders';
import { restaurantsApi } from '../../api/restaurants';
import type { Restaurant, Courier, Order } from '../../types/api';

interface StatCard {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [restaurantData, courierData, orderData] = await Promise.all([
          restaurantsApi.getAll({ size: 100 }),
          couriersApi.getAll({ size: 100 }),
          ordersApi.getAll({ size: 100 }),
        ]);
        setRestaurants(restaurantData.content);
        setCouriers(courierData.content);
        setOrders(orderData.content);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activeRestaurants = restaurants.filter(r => r.status === 'ACTIVE').length;
  const pendingCouriers = couriers.filter(c => c.approvalStatus === 'PENDING').length;
  const availableCouriers = couriers.filter(c => c.approvalStatus === 'APPROVED' && c.availability === 'AVAILABLE').length;
  const todayDelivered = orders.filter(o => o.status === 'DELIVERED').length;
  const activeOrders = orders.filter(o => ['ASSIGNED', 'ACCEPTED', 'PICKED_UP'].includes(o.status)).length;
  const failedOrders = orders.filter(o => o.status === 'FAILED').length;
  const totalRevenue = orders.filter(o => o.status === 'DELIVERED').reduce((s, o) => s + o.deliveryFee, 0);

  const stats: StatCard[] = [
    {
      label: 'Aktif Restoran', value: activeRestaurants,
      sub: `${restaurants.length} toplam`,
      icon: <Store size={22} />, color: '#6366F1', trend: 12
    },
    {
      label: 'Kurye (Müsait)', value: availableCouriers,
      sub: `${couriers.length} toplam kurye`,
      icon: <Users size={22} />, color: '#10B981', trend: 5
    },
    {
      label: 'Bugün Teslim', value: todayDelivered,
      sub: `${activeOrders} aktif teslimat`,
      icon: <CheckCircle size={22} />, color: '#F59E0B', trend: 18
    },
    {
      label: 'Platform Geliri', value: `₺${totalRevenue.toFixed(0)}`,
      sub: 'Teslimat ücreti toplamı',
      icon: <DollarSign size={22} />, color: '#EF4444', trend: 22
    },
  ];

  const statusDistribution = [
    { label: 'Oluşturuldu', count: orders.filter(o => o.status === 'CREATED').length, color: '#6B7280' },
    { label: 'Bekliyor', count: orders.filter(o => o.status === 'READY_FOR_DISPATCH').length, color: '#F59E0B' },
    { label: 'Atandı', count: orders.filter(o => o.status === 'ASSIGNED').length, color: '#3B82F6' },
    { label: 'Kabul', count: orders.filter(o => o.status === 'ACCEPTED').length, color: '#8B5CF6' },
    { label: 'Alındı', count: orders.filter(o => o.status === 'PICKED_UP').length, color: '#06B6D4' },
    { label: 'Teslim', count: orders.filter(o => o.status === 'DELIVERED').length, color: '#10B981' },
    { label: 'Başarısız', count: failedOrders, color: '#EF4444' },
    { label: 'İptal', count: orders.filter(o => o.status === 'CANCELLED').length, color: '#374151' },
  ];
  const maxCount = Math.max(...statusDistribution.map(s => s.count), 1);

  const recentOrders = orders.slice(0, 8);

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string }> = {
      CREATED: { label: 'Oluşturuldu', color: '#6B7280' },
      READY_FOR_DISPATCH: { label: 'Bekliyor', color: '#F59E0B' },
      ASSIGNED: { label: 'Atandı', color: '#3B82F6' },
      ACCEPTED: { label: 'Kabul', color: '#8B5CF6' },
      PICKED_UP: { label: 'Alındı', color: '#06B6D4' },
      DELIVERED: { label: 'Teslim', color: '#10B981' },
      FAILED: { label: 'Başarısız', color: '#EF4444' },
      CANCELLED: { label: 'İptal', color: '#374151' },
    };
    const s = map[status] || { label: status, color: '#6B7280' };
    return (
      <span style={{
        background: s.color + '22', color: s.color, border: `1px solid ${s.color}44`,
        borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 600
      }}>
        {s.label}
      </span>
    );
  };

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, color: '#6B7280' }}>Yükleniyor...</div>;

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>Admin Kontrol Paneli</h1>
            <p style={{ color: '#9CA3AF', fontSize: 13, margin: 0 }}>Platform genel durumu ve istatistikler</p>
          </div>
        </div>
      </div>

      {/* Pending Couriers Alert */}
      {pendingCouriers > 0 && (
        <div onClick={() => navigate('/admin/couriers?filter=PENDING')}
          style={{
            background: 'linear-gradient(135deg, #F59E0B22, #EF444422)',
            border: '1px solid #F59E0B44',
            borderRadius: 12, padding: '14px 20px',
            display: 'flex', alignItems: 'center', gap: 12,
            marginBottom: 24, cursor: 'pointer'
          }}>
          <AlertTriangle size={20} color="#F59E0B" />
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 600, color: '#F59E0B' }}>Onay Bekleyen Kuryeler</span>
            <span style={{ color: '#9CA3AF', marginLeft: 8 }}>{pendingCouriers} kurye onay bekliyor</span>
          </div>
          <ArrowRight size={16} color="#F59E0B" />
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0',
            borderRadius: 14, padding: '20px 22px',
            position: 'relative', overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute', top: 0, right: 0, width: 80, height: 80,
              background: s.color + '11', borderRadius: '0 14px 0 80px'
            }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{
                width: 42, height: 42, borderRadius: 10,
                background: s.color + '22', color: s.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {s.icon}
              </div>
              {s.trend && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#10B981', fontSize: 12 }}>
                  <ArrowUpRight size={13} />
                  <span>+{s.trend}%</span>
                </div>
              )}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F9FAFB', letterSpacing: -1 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#9CA3AF', marginTop: 2 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>{s.sub}</div>}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Order Status Distribution */}
        <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <BarChart3 size={18} color="#6366F1" />
            <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Sipariş Dağılımı</span>
            <span style={{ marginLeft: 'auto', color: '#6B7280', fontSize: 12 }}>{orders.length} toplam</span>
          </div>
          {statusDistribution.map((s, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: '#9CA3AF' }}>{s.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: s.color }}>{s.count}</span>
              </div>
              <div style={{ height: 6, background: '#374151', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  width: `${(s.count / maxCount) * 100}%`,
                  background: s.color,
                  transition: 'width 0.6s ease'
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Zap size={18} color="#F59E0B" />
            <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Hızlı İşlemler</span>
          </div>
          {[
            { label: 'Restoran Yönetimi', sub: `${activeRestaurants} aktif restoran`, icon: <Store size={18} />, path: '/admin/restaurants', color: '#6366F1' },
            { label: 'Kurye Yönetimi', sub: `${pendingCouriers > 0 ? pendingCouriers + ' onay bekliyor' : 'Tümü onaylı'}`, icon: <Users size={18} />, path: '/admin/couriers', color: '#10B981' },
            { label: 'Bölge Yönetimi', sub: 'Hizmet bölgelerini yönet', icon: <Activity size={18} />, path: '/admin/regions', color: '#06B6D4' },
            { label: 'Komisyon Hakediş', sub: 'Ödemeler ve raporlar', icon: <DollarSign size={18} />, path: '/admin/commissions', color: '#F59E0B' },
            { label: 'Raporlar', sub: 'Performans analizi', icon: <BarChart3 size={18} />, path: '/admin/reports', color: '#EF4444' },
          ].map((item, i) => (
            <div key={i} onClick={() => navigate(item.path)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                marginBottom: 4,
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#374151')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 9,
                background: item.color + '22', color: item.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {item.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#E2E8F0' }}>{item.label}</div>
                <div style={{ color: '#6B7280', fontSize: 12 }}>{item.sub}</div>
              </div>
              <ArrowRight size={15} color="#6B7280" />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div style={{ background: '#0a1d39', border: '1px solid #0f2649', color: '#E2E8F0', borderRadius: 14, padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={18} color="#6366F1" />
            <span style={{ fontWeight: 600, fontSize: 15, color: '#E2E8F0' }}>Son Siparişler</span>
          </div>
          <button onClick={() => navigate('/admin/reports')} style={{
            background: 'none', border: 'none', color: '#6366F1',
            cursor: 'pointer', fontSize: 13, fontWeight: 500,
            display: 'flex', alignItems: 'center', gap: 4
          }}>
            Tümünü Gör <ArrowRight size={14} />
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #374151' }}>
                {['Sipariş Kodu', 'Restoran', 'Müşteri', 'Tutar', 'Durum', 'Tarih'].map(h => (
                  <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#6B7280', fontWeight: 500, fontSize: 11, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id} style={{ borderBottom: '1px solid #132f5c' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#132f5c')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: '#6366F1', fontFamily: 'monospace' }}>{o.orderCode}</td>
                  <td style={{ padding: '10px 12px', color: '#9CA3AF' }}>{o.restaurantName}</td>
                  <td style={{ padding: '10px 12px' }}>{o.customerName}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>₺{o.totalAmount.toFixed(2)}</td>
                  <td style={{ padding: '10px 12px' }}>{statusBadge(o.status)}</td>
                  <td style={{ padding: '10px 12px', color: '#6B7280', fontSize: 11 }}>{new Date(o.createdAt).toLocaleString('tr-TR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}





