import { WifiOff } from 'lucide-react';
import { useRealtimeStore } from '../../stores/realtimeStore';

export default function WSStatusBar() {
  const { connected } = useRealtimeStore();
  if (connected) return null;
  return (
    <div className="ws-bar">
      <WifiOff size={13} />
      Canlı bağlantı koptu — veriler periyodik olarak yenileniyor
    </div>
  );
}
