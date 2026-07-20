import { useEffect, useRef } from 'react';
import { Bell, Check } from 'lucide-react';
import { useRealtimeStore } from '../../stores/realtimeStore';
import { formatRelativeTime } from '../../utils/format';

interface Props { onClose: () => void; }

export default function NotificationDropdown({ onClose }: Props) {
  const { notifications, markAllRead, markRead } = useRealtimeStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div className="notif-dropdown" ref={ref}>
      <div className="notif-header">
        <span className="notif-title">Bildirimler</span>
        {notifications.some(n => !n.read) && (
          <button className="btn btn-ghost btn-sm" onClick={markAllRead} style={{ fontSize: 12 }}>
            <Check size={13} /> Tümünü okundu işaretle
          </button>
        )}
      </div>
      <div className="notif-list">
        {notifications.length === 0 && (
          <div className="notif-empty">
            <Bell size={32} style={{ marginBottom: 8, opacity: .3, display: 'block', margin: '0 auto 8px' }} />
            Henüz bildirim yok
          </div>
        )}
        {notifications.slice(0, 20).map(n => (
          <div key={n.id} className={`notif-item${!n.read ? ' unread' : ''}`} onClick={() => markRead(n.id)}>
            <div className="notif-item-icon">
              <Bell size={16} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="notif-item-title">{n.title}</div>
              <div className="notif-item-msg">{n.message}</div>
              <div className="notif-item-time">{formatRelativeTime(n.timestamp)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
