import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleBack = () => {
    navigate('/');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0a1d39',
      fontFamily: 'Inter, sans-serif',
      padding: '20px',
      color: '#f8fafc'
    }}>
      <div style={{
        textAlign: 'center',
        maxWidth: '440px',
        padding: '32px',
        background: '#0a1d39',
        borderRadius: '16px',
        border: '1px solid #334155',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          background: '#fee2e2',
          color: '#ef4444',
          borderRadius: '50%',
          marginBottom: '20px'
        }}>
          <ShieldAlert size={36} />
        </div>
        
        <h1 style={{
          fontSize: '24px',
          fontWeight: 800,
          marginBottom: '8px',
          color: '#fff'
        }}>Giriş Engellendi</h1>
        
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          lineHeight: '1.6',
          marginBottom: '24px'
        }}>
          Bu sayfaya erişim yetkiniz bulunmamaktadır. Lütfen doğru kullanıcı hesabı ile giriş yaptığınızdan emin olun.
        </p>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <button
            onClick={handleBack}
            className="btn btn-primary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <ArrowLeft size={16} /> Panelinize Geri Dönün
          </button>
          
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <LogOut size={16} /> Farklı Hesapla Giriş Yap
          </button>
        </div>
      </div>
    </div>
  );
}



