import { useQuery } from '@tanstack/react-query';
import { ShoppingBag, CheckCircle, Clock, ArrowRight, ClipboardList } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useBranchStore } from '../../stores/branchStore';
import { reportsApi } from '../../api/reports';
import { ordersApi } from '../../api/orders';
import { formatCurrency, formatDateTime } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const { activeBranchId } = useBranchStore();

  // Fetch Stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['reports', 'restaurant', 'dashboard', activeBranchId],
    queryFn: () => reportsApi.getRestaurantDashboard(activeBranchId || undefined),
    enabled: !!activeBranchId,
  });

  // Fetch Latest 5 Orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', 'latest', activeBranchId],
    queryFn: () => ordersApi.getAll({ branchId: activeBranchId || undefined, page: 0, size: 5 }),
    enabled: !!activeBranchId,
  });

  const latestOrders = ordersData?.content || [];

  if (statsLoading || ordersLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="skeleton-title skeleton" style={{ width: '200px' }} />
        <div className="stats-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 100 }} />
          ))}
        </div>
        <div className="skeleton skeleton-card" style={{ height: 300 }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>Genel Bakış</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Bugünkü şube siparişlerinizin performans durumu</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FFF3F0', color: 'var(--accent)' }}>
            <ShoppingBag size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.todayOrders || 0}</div>
            <div className="stat-label">Toplam Sipariş</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#EFF6FF', color: '#3B82F6' }}>
            <ClipboardList size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.readyForDispatch || 0}</div>
            <div className="stat-label">Atama Bekleyen</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ECFDF5', color: '#10B981' }}>
            <CheckCircle size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.delivered || 0}</div>
            <div className="stat-label">Teslim Edilen</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#FFFBEB', color: '#F59E0B' }}>
            <Clock size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{stats?.averageDeliveryMinutes ? `${stats.averageDeliveryMinutes} dk` : '0 dk'}</div>
            <div className="stat-label">Ort. Teslimat Süresi</div>
          </div>
        </div>
      </div>

      {/* Latest Orders Section */}
      <div className="card" style={{ padding: '20px' }}>
        <div className="card-header" style={{ marginBottom: '16px' }}>
          <div>
            <h3 className="card-title">Son Siparişler</h3>
            <p className="card-sub">Şubenizden oluşturulan en son 5 sipariş</p>
          </div>
          <Link to="/restaurant/orders" style={{
            fontSize: '13px',
            color: 'var(--accent)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}>
            Tümünü Gör <ArrowRight size={14} />
          </Link>
        </div>

        {latestOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3 className="empty-title">Henüz sipariş yok</h3>
            <p className="empty-sub">Şubenize ait bugün oluşturulmuş herhangi bir sipariş bulunamadı.</p>
            <button className="btn btn-primary" onClick={() => navigate('/restaurant/orders/new')}>
              Yeni Sipariş Oluştur
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sipariş Kodu</th>
                  <th>Müşteri</th>
                  <th>Tutar</th>
                  <th>Durum</th>
                  <th>Tarih</th>
                  <th style={{ textAlign: 'right' }}>Aksiyon</th>
                </tr>
              </thead>
              <tbody>
                {latestOrders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>#{o.orderCode}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{o.customerName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{o.customerPhone}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(o.totalAmount)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDateTime(o.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/restaurant/orders/${o.id}`)}
                      >
                        Detay
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
