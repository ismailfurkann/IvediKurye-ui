import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function RestaurantNewOrder() {
  const navigate = useNavigate();
  
  useEffect(() => {
    navigate('/restaurant/pos?mode=new', { replace: true });
  }, [navigate]);

  return (
    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600 }}>
      Yeni Sipariş POS Ekranına Yönlendiriliyor...
    </div>
  );
}
