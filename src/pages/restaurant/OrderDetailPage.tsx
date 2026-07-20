import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function RestaurantOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (id) {
      navigate(`/restaurant/pos?orderId=${id}`, { replace: true });
    }
  }, [id, navigate]);

  return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600 }}>
      Sipariş Detayı POS Ekranına Yönlendiriliyor...
    </div>
  );
}
