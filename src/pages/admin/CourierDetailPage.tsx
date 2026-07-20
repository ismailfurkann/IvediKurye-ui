import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle, Package, Shield, XCircle } from 'lucide-react';
import { assignmentsApi } from '../../api/assignments';
import { couriersApi } from '../../api/couriers';
import { getApiErrorMessage } from '../../api/client';
import { formatDateTime } from '../../utils/format';

export default function AdminCourierDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['couriers', 'detail', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const courierId = id || '';
      const [courier, assignments] = await Promise.all([
        couriersApi.getById(courierId),
        assignmentsApi.getByCourier(courierId, { size: 20 }),
      ]);
      return { courier, assignments: assignments.content };
    },
  });

  const handleApproval = async (status: 'APPROVED' | 'REJECTED' | 'BLOCKED') => {
    if (!id) return;
    setProcessing(true);
    setMutationError(null);
    try {
      if (status === 'APPROVED') await couriersApi.approve(id);
      if (status === 'REJECTED') await couriersApi.reject(id);
      if (status === 'BLOCKED') await couriersApi.block(id);
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setProcessing(false);
    }
  };

  if (!id) return <div className="empty-state">Kurye id bulunamadı.</div>;
  if (query.isLoading) return <div className="empty-state">Yükleniyor...</div>;
  if (query.error) return <div className="alert alert-error">{getApiErrorMessage(query.error)}</div>;
  if (!query.data?.courier) return <div className="empty-state">Kurye bulunamadı.</div>;

  const { courier, assignments } = query.data;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <button className="btn btn-sm btn-secondary" onClick={() => navigate('/admin/couriers')}><ArrowLeft size={15} /> Geri</button>

      <div className="card" style={{ marginTop: 16, padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>{courier.fullName}</h1>
            <p style={{ margin: '4px 0', color: '#64748B' }}>{courier.email} {courier.phone ? ` / ${courier.phone}` : ''}</p>
            <p style={{ margin: 0, color: '#64748B' }}>{courier.vehicleType} {courier.plateNumber ? ` / ${courier.plateNumber}` : ''}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <span className="status-badge success"><Shield size={13} /> {courier.approvalStatus}</span>
            <span className="status-badge neutral">{courier.availability}</span>
          </div>
        </div>
        {mutationError && <div className="alert alert-error" style={{ marginTop: 14 }}>{mutationError}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-sm btn-primary" disabled={processing} onClick={() => handleApproval('APPROVED')}><CheckCircle size={14} /> Onayla</button>
          <button className="btn btn-sm btn-secondary" disabled={processing} onClick={() => handleApproval('REJECTED')}><XCircle size={14} /> Reddet</button>
          <button className="btn btn-sm btn-secondary" disabled={processing} onClick={() => handleApproval('BLOCKED')}><Ban size={14} /> Blokla</button>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16, overflowX: 'auto' }}>
        <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Package size={18} color="#6366F1" /> <strong>Son Atamalar</strong>
        </div>
        {assignments.length === 0 ? (
          <div className="empty-state">Henüz kayıt bulunmuyor</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Sipariş</th>
                <th>Durum</th>
                <th>Restoran</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td>{assignment.orderCode}</td>
                  <td>{assignment.status}</td>
                  <td>{assignment.restaurantName}</td>
                  <td>{formatDateTime(assignment.assignedAt || '')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
