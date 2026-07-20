import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, RefreshCw } from 'lucide-react';
import { assignmentsApi } from '../../api/assignments';
import { couriersApi } from '../../api/couriers';
import { getApiErrorMessage } from '../../api/client';
import { formatDateTime, VEHICLE_LABELS } from '../../utils/format';
import type { Assignment } from '../../types/api';

export default function ManagerActiveDeliveries() {
  const queryClient = useQueryClient();
  const [reassignTarget, setReassignTarget] = useState<Assignment | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const assignmentsQuery = useQuery({
    queryKey: ['assignments', 'active'],
    queryFn: () => assignmentsApi.getActive(),
    refetchInterval: 12000,
  });

  const availableCouriersQuery = useQuery({
    queryKey: ['couriers', 'available'],
    queryFn: () => couriersApi.getAvailable(),
    enabled: Boolean(reassignTarget),
  });

  const reassignMutation = useMutation({
    mutationFn: ({ assignmentId, courierId }: { assignmentId: Assignment['id']; courierId: Assignment['courierId'] }) =>
      assignmentsApi.reassign(assignmentId, courierId),
    onSuccess: (assignment) => {
      setSuccessMessage(`Görev ${assignment.courierName} kişisine yeniden atandı.`);
      setErrorMessage(null);
      setReassignTarget(null);
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['couriers'] });
    },
    onError: (error) => {
      setErrorMessage(getApiErrorMessage(error));
    },
  });

  const activeAssignments = assignmentsQuery.data?.content || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Aktif Teslimatlar</h1>
        <p style={{ color: '#64748B', marginTop: 4 }}>Kuryede veya atama aşamasında olan siparişler.</p>
      </div>

      {successMessage && <div className="alert alert-success"><Check size={16} /> {successMessage}</div>}
      {errorMessage && <div className="alert alert-error"><AlertTriangle size={16} /> {errorMessage}</div>}
      {assignmentsQuery.error && <div className="alert alert-error">{getApiErrorMessage(assignmentsQuery.error)}</div>}

      <button className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={() => assignmentsQuery.refetch()} disabled={assignmentsQuery.isFetching}>
        <RefreshCw size={16} /> Yenile
      </button>

      {assignmentsQuery.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : activeAssignments.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Sipariş</th>
                <th>Kurye</th>
                <th>Durum</th>
                <th>Atama</th>
                <th>Adres</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {activeAssignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td>{assignment.orderCode}<br /><span style={{ color: '#64748B' }}>{assignment.restaurantName}</span></td>
                  <td>{assignment.courierName}<br /><span style={{ color: '#64748B' }}>{(VEHICLE_LABELS as Record<string, string>)[assignment.courierVehicleType] || assignment.courierVehicleType}</span></td>
                  <td>{assignment.status}</td>
                  <td>{formatDateTime(assignment.assignedAt || '')}</td>
                  <td>{assignment.customerAddress}</td>
                  <td><button className="btn btn-sm btn-secondary" onClick={() => setReassignTarget(assignment)}>Yeniden Ata</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reassignTarget && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setReassignTarget(null)}>
          <div className="modal" style={{ maxWidth: 520 }}>
            <h3>Yeniden Ata</h3>
            {availableCouriersQuery.isLoading ? (
              <div className="empty-state">Kuryeler yükleniyor...</div>
            ) : (availableCouriersQuery.data || []).length === 0 ? (
              <div className="empty-state">Uygun kurye yok</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(availableCouriersQuery.data || []).map((courier) => (
                  <button key={courier.id} className="btn btn-secondary" disabled={reassignMutation.isPending} onClick={() => reassignMutation.mutate({ assignmentId: reassignTarget.id, courierId: courier.id })}>
                    {courier.fullName} - {courier.vehicleType}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
