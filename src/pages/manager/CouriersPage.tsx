import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Search, Star, Phone } from 'lucide-react';
import { couriersApi } from '../../api/couriers';
import { VEHICLE_LABELS, callPhone } from '../../utils/format';
import type { CourierAvailability, VehicleType } from '../../types/api';

export default function ManagerCouriers() {
  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<string>('ALL');

  // Fetch Couriers
  const { data, isLoading } = useQuery({
    queryKey: ['manager', 'couriers', 'list', availabilityFilter, vehicleFilter, search],
    queryFn: () => couriersApi.getAll({
      availability: availabilityFilter === 'ALL' ? undefined : availabilityFilter as CourierAvailability,
      vehicleType: vehicleFilter === 'ALL' ? undefined : vehicleFilter as VehicleType,
      search: search || undefined
    }),
  });

  const couriers = data?.content || [];

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'MOTORBIKE': return '🏍️';
      case 'BICYCLE': return '🚲';
      case 'CAR': return '🚗';
      case 'WALKING': return '🚶';
      default: return '🏍️';
    }
  };

  const getAvailabilityBadgeClass = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'badge-active';
      case 'ON_BREAK': return 'badge-assigned';
      default: return 'badge-inactive';
    }
  };

  const getAvailabilityLabel = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'Müsait';
      case 'ON_BREAK': return 'Molada';
      default: return 'Çevrimdışı';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>Kurye Listesi</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Sistemde kayıtlı aktif kuryelerin çalışma durumu ve puan takibi</p>
      </div>

      {/* Filters Bar */}
      <div className="filters-bar" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Kurye adı ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '38px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="form-select"
            style={{ minWidth: '130px', height: '36px' }}
          >
            <option value="ALL">Tüm Durumlar</option>
            <option value="AVAILABLE">Müsait</option>
            <option value="BUSY">Meşgul / Taşıyor</option>
            <option value="ON_BREAK">Molada</option>
            <option value="OFFLINE">Çevrimdışı</option>
          </select>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="form-select"
            style={{ minWidth: '130px', height: '36px' }}
          >
            <option value="ALL">Tüm Araçlar</option>
            <option value="MOTORBIKE">Motosiklet</option>
            <option value="BICYCLE">Bisiklet</option>
            <option value="CAR">Otomobil</option>
            <option value="WALKING">Yaya</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton skeleton-card" style={{ height: 60 }} />
          ))}
        </div>
      ) : couriers.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🚴</div>
            <h3 className="empty-title">Kurye bulunamadı</h3>
            <p className="empty-sub">Seçtiğiniz filtreler veya arama kriterleri ile eşleşen kurye kaydı bulunmamaktadır.</p>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Kurye Adı</th>
                <th>İletişim</th>
                <th>Araç Tipi</th>
                <th>Plaka</th>
                <th>Çalışma Durumu</th>
                <th>Puan (Rating)</th>
                <th>Aktif Görev</th>
                <th>Toplam Teslimat</th>
                <th style={{ textAlign: 'right' }}>Aksiyon</th>
              </tr>
            </thead>
            <tbody>
              {couriers.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.fullName}</td>
                  <td>
                    <div style={{ fontSize: '13.5px', fontWeight: 500 }}>{c.phone}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{c.email}</div>
                  </td>
                  <td>
                    <span style={{ fontSize: '16px', marginRight: 4 }}>{getVehicleIcon(c.vehicleType)}</span>
                    <span style={{ fontSize: '13px', fontWeight: 500 }}>{VEHICLE_LABELS[c.vehicleType]}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{c.plateNumber || '-'}</td>
                  <td>
                    <span className={`badge ${getAvailabilityBadgeClass(c.availability)}`}>
                      {getAvailabilityLabel(c.availability)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      <span>{c.rating}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: c.activeAssignmentCount > 0 ? 'var(--accent)' : 'inherit' }}>
                    {c.activeAssignmentCount}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{c.totalDeliveries || 0}</td>
                  <td style={{ textAlign: 'right' }}>
                    <a
                      href={c.phone ? callPhone(c.phone) : undefined}
                      className="btn btn-secondary btn-sm"
                      title="Telefonla ara"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    >
                      <Phone size={12} /> Ara
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
