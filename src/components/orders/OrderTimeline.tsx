import type { StatusHistoryEntry, OrderStatus } from '../../types/api';
import { formatDateTime } from '../../utils/format';
import { ORDER_STATUS_LABELS } from '../../utils/format';
import { CheckCircle, Clock, Package, Truck, XCircle, AlertCircle } from 'lucide-react';

const STATUS_ICON: Record<OrderStatus, React.ReactNode> = {
  CREATED: <Clock size={12} />,
  READY_FOR_DISPATCH: <Package size={12} />,
  ASSIGNED: <Truck size={12} />,
  ACCEPTED: <Truck size={12} />,
  PICKED_UP: <Truck size={12} />,
  DELIVERED: <CheckCircle size={12} />,
  CANCELLED: <XCircle size={12} />,
  FAILED: <AlertCircle size={12} />,
};

interface Props {
  history: StatusHistoryEntry[];
}

export default function OrderTimeline({ history }: Props) {
  const sorted = [...history].sort(
    (a, b) => new Date(a.occurredAt).getTime() - new Date(b.occurredAt).getTime()
  );

  if (sorted.length === 0) {
    return <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Durum geçmişi bulunamadı.</p>;
  }

  return (
    <div className="timeline">
      {sorted.map((entry, i) => {
        const isLast = i === sorted.length - 1;
        const isDone = entry.newStatus === 'DELIVERED';
        return (
          <div key={entry.id} className="timeline-item">
            {!isLast && <div className="timeline-line" />}
            <div className={`timeline-dot ${isDone ? 'done' : isLast ? 'active' : 'done'}`}>
              {STATUS_ICON[entry.newStatus]}
            </div>
            <div className="timeline-content">
              <div className="timeline-title">{ORDER_STATUS_LABELS[entry.newStatus]}</div>
              {entry.actorName && (
                <div className="text-sm text-muted">Tarafından: {entry.actorName}</div>
              )}
              {entry.note && (
                <div className="text-sm text-secondary" style={{ marginTop: 2 }}>{entry.note}</div>
              )}
              <div className="timeline-time">{formatDateTime(entry.occurredAt)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
