import type { Order } from '../../types/api';
import { formatCurrency, calculateWaitingTime } from '../../utils/format';
import StatusBadge from '../common/StatusBadge';
import { Clock, MapPin, ShoppingBag } from 'lucide-react';

interface Props {
  order: Order;
  onClick?: () => void;
  selected?: boolean;
}

export default function OrderCard({ order, onClick, selected }: Props) {
  const waiting = order.submittedAt ? calculateWaitingTime(order.submittedAt) : null;

  return (
    <div
      className={`dispatch-card${selected ? ' selected' : ''}${order.priority === 'URGENT' ? ' urgent' : ''}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="dispatch-card-code">#{order.orderCode}</div>
      {order.priority !== 'NORMAL' && (
        <span className={`badge badge-${order.priority.toLowerCase()}`} style={{ marginBottom: 4, display: 'inline-flex' }}>
          {order.priority === 'URGENT' ? '🔴 ACİL' : '⚡ YÜKSEK'}
        </span>
      )}
      <div className="dispatch-card-restaurant">
        <ShoppingBag size={12} style={{ display: 'inline', marginRight: 4, opacity: .7 }} />
        {order.restaurantName} {order.branchName ? `— ${order.branchName}` : ''}
      </div>
      <div className="dispatch-card-address">
        <MapPin size={11} style={{ display: 'inline', marginRight: 3, opacity: .6 }} />
        {order.customerAddress}
      </div>
      <div className="dispatch-card-footer">
        <span className="dispatch-card-amount">{formatCurrency(order.orderAmount)}</span>
        {waiting && (
          <span className={`dispatch-card-time${waiting.isOverdue ? ' overdue' : ''}`}>
            <Clock size={11} />
            {waiting.label}
          </span>
        )}
      </div>
      {order.activeAssignment && (
        <div className="dispatch-card-courier">
          <span>🏍️</span>
          <span>{order.activeAssignment.courierName}</span>
          <StatusBadge status={order.activeAssignment.status} size="sm" />
        </div>
      )}
    </div>
  );
}
