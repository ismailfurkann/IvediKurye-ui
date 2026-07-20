import { Outlet } from 'react-router-dom';

// Courier layout is mobile-first — pages handle their own header/tabs
export default function CourierLayout() {
  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: '#F8FAFC' }}>
      <Outlet />
    </div>
  );
}
