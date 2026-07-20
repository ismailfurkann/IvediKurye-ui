import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Ban, CheckCircle, Eye, Search, Users, XCircle } from 'lucide-react';
import { couriersApi } from '../../api/couriers';
import { getApiErrorMessage } from '../../api/client';
import type { AvailabilityStatus, Courier, CourierApprovalStatus } from '../../types/api';

const approvalOptions: CourierApprovalStatus[] = ['APPROVED', 'PENDING', 'REJECTED', 'BLOCKED'];
const availabilityOptions: AvailabilityStatus[] = ['AVAILABLE', 'BUSY', 'OFFLINE', 'ON_BREAK'];

export default function AdminCouriersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState(searchParams.get('filter') || '');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['couriers', 'admin', search, approvalFilter, availabilityFilter],
    queryFn: () => couriersApi.getAll({
      search: search || undefined,
      approvalStatus: (approvalFilter || undefined) as CourierApprovalStatus | undefined,
      availability: (availabilityFilter || undefined) as AvailabilityStatus | undefined,
      size: 100,
    }),
  });

  const couriers = query.data?.content || [];

  const handleApproval = async (courier: Courier, status: 'APPROVED' | 'REJECTED' | 'BLOCKED') => {
    setProcessingId(courier.id);
    setMutationError(null);
    try {
      if (status === 'APPROVED') await couriersApi.approve(courier.id);
      if (status === 'REJECTED') await couriersApi.reject(courier.id);
      if (status === 'BLOCKED') await couriersApi.block(courier.id);
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Users size={22} color="#6366F1" /> Kuryeler
        </h1>
        <p style={{ color: '#64748B', margin: '4px 0 0' }}>Kuryeleri görüntüleyin ve legacy onay durumlarını yönetin.</p>
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{mutationError}</div>}
      {query.error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{getApiErrorMessage(query.error)}</div>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8' }} />
          <input className="form-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kurye ara..." style={{ paddingLeft: 36 }} />
        </div>
        <select className="form-select" value={approvalFilter} onChange={(event) => setApprovalFilter(event.target.value)}>
          <option value="">Tüm Onay Durumları</option>
          {approvalOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <select className="form-select" value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)}>
          <option value="">Tüm Müsaitlikler</option>
          {availabilityOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>

      {query.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : couriers.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Kurye</th>
                <th>Araç</th>
                <th>Bölge</th>
                <th>Müsaitlik</th>
                <th>Onay</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {couriers.map((courier) => (
                <tr key={courier.id}>
                  <td><strong>{courier.fullName}</strong><br /><span style={{ color: '#64748B' }}>{courier.email}</span></td>
                  <td>{courier.vehicleType}{courier.plateNumber ? ` / ${courier.plateNumber}` : ''}</td>
                  <td>{courier.regionName || '-'}</td>
                  <td>{courier.availability}</td>
                  <td>{courier.approvalStatus}</td>
                  <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => navigate(`/admin/couriers/${courier.id}`)}><Eye size={14} /> Detay</button>
                    {courier.approvalStatus === 'PENDING' && (
                      <>
                        <button className="btn btn-sm btn-primary" disabled={processingId === courier.id} onClick={() => handleApproval(courier, 'APPROVED')}><CheckCircle size={14} /> Onayla</button>
                        <button className="btn btn-sm btn-secondary" disabled={processingId === courier.id} onClick={() => handleApproval(courier, 'REJECTED')}><XCircle size={14} /> Reddet</button>
                      </>
                    )}
                    {courier.approvalStatus === 'APPROVED' && (
                      <button className="btn btn-sm btn-secondary" disabled={processingId === courier.id} onClick={() => handleApproval(courier, 'BLOCKED')}><Ban size={14} /> Blokla</button>
                    )}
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
