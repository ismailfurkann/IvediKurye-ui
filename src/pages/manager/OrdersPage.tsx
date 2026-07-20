import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { ordersApi } from '../../api/orders';
import { formatCurrency, formatDateTime } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';
import type { OrderStatus } from '../../types/api';

export default function ManagerOrders() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState(0);
  const size = 10;

  // Fetch all orders globally for admin/manager
  const { data, isLoading } = useQuery({
    queryKey: ['manager', 'orders', 'list', statusFilter, search, page],
    queryFn: () => ordersApi.getAll({
      status: statusFilter === 'ALL' ? undefined : statusFilter as OrderStatus,
      search: search || undefined,
      page,
      size
    }),
  });

  const orders = data?.content || [];
  const totalPages = data?.totalPages || 1;

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    setPage(0);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(0);
  };

  const statusChips = [
    { label: 'Tümü', value: 'ALL' },
    { label: 'Oluşturuldu', value: 'CREATED' },
    { label: 'Atama Bekliyor', value: 'READY_FOR_DISPATCH' },
    { label: 'Atandı', value: 'ASSIGNED' },
    { label: 'Kurye Yolda', value: 'PICKED_UP' },
    { label: 'Teslim Edildi', value: 'DELIVERED' },
    { label: 'Başarısız', value: 'FAILED' },
    { label: 'İptal Edildi', value: 'CANCELLED' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>Sipariş Arama</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Sistemdeki tüm aktif ve geçmiş siparişleri arayın ve filtreleyin</p>
      </div>

      {/* Filters Bar */}
      <div className="filters-bar" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Sipariş kodu, restoran adı veya müşteri ara..."
            value={search}
            onChange={handleSearchChange}
            style={{ paddingLeft: '38px' }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {statusChips.map((chip) => (
            <button
              key={chip.value}
              className={`filter-chip ${statusFilter === chip.value ? 'active' : ''}`}
              onClick={() => handleStatusFilterChange(chip.value)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 60 }} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <h3 className="empty-title">Sipariş bulunamadı</h3>
            <p className="empty-sub">Aradığınız kriterlerle eşleşen herhangi bir sipariş kaydı sistemde bulunmamaktadır.</p>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sipariş Kodu</th>
                <th>Restoran / Şube</th>
                <th>Müşteri Bilgisi</th>
                <th>Kurye Bilgisi</th>
                <th>Tutar</th>
                <th>Durum</th>
                <th>Oluşturulma</th>
                <th style={{ textAlign: 'right' }}>Aksiyon</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>#{o.orderCode}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.restaurantName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{o.branchName}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.customerName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{o.customerPhone}</div>
                  </td>
                  <td>
                    {o.activeAssignment?.courierName ? (
                      <div>
                        <div style={{ fontWeight: 600 }}>{o.activeAssignment.courierName}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{o.activeAssignment.courierPhone}</div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Atanmamış</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(o.totalAmount)}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '12.5px' }}>{formatDateTime(o.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {/* View detail - in restaurant detail or manager detail */}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/restaurant/orders/${o.id}`)}
                      title="Sipariş detay timeline'ını gör"
                    >
                      <Eye size={12} /> İncele
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination">
              <span className="pagination-info">Toplam {data?.totalElements || 0} kayıttan {page * size + 1} - {Math.min((page + 1) * size, data?.totalElements || 0)} arası gösteriliyor</span>
              <div className="pagination-controls">
                <button
                  className="page-btn"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  &lt;
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    className={`page-btn ${page === idx ? 'active' : ''}`}
                    onClick={() => setPage(idx)}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  className="page-btn"
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={page === totalPages - 1}
                >
                  &gt;
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
