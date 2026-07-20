import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, LogIn, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authApi } from '../../api/auth';
import { getApiErrorMessage } from '../../api/client';

const loginSchema = z.object({
  email: z.string().min(1, 'E-posta alanı zorunludur').email('Geçersiz e-posta adresi'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { setAuth, setToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(data);
      setToken(res.token, Boolean(res.mustChangePassword));
      const user = await authApi.me();
      setAuth(user, res.token, Boolean(res.mustChangePassword || user.mustChangePassword));

      if (res.mustChangePassword || user.mustChangePassword) {
        navigate('/change-password', { replace: true });
        return;
      }

      // Redirect based on role
      switch (user.role) {
        case 'PLATFORM_ADMIN':
          navigate('/admin/dashboard');
          break;
        case 'PLATFORM_MANAGER':
          navigate('/manager/dispatch');
          break;
        case 'RESTAURANT_OWNER':
        case 'RESTAURANT_STAFF':
          navigate('/restaurant/orders');
          break;
        case 'COURIER':
          navigate('/courier/home');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      setError(getApiErrorMessage(err) || 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 10% 20%, #132f5c 0%, #0a1d39 90%)',
      padding: '20px',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        background: 'rgba(30, 41, 59, 0.7)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
        padding: '32px 24px',
        color: '#f8fafc'
      }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '48px',
            height: '48px',
            background: 'var(--accent)',
            color: 'white',
            borderRadius: '12px',
            fontSize: '24px',
            fontWeight: 800,
            marginBottom: '12px',
            boxShadow: '0 4px 14px rgba(255, 87, 34, 0.4)'
          }}>9</div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>ivedi kurye</h2>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}> Dispatch Yönetim Platformu</p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '16px', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>E-posta</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                {...register('email')}
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="ornek@ivedi.com"
                style={{
                  paddingLeft: '38px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  color: '#fff'
                }}
                disabled={loading}
              />
            </div>
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#cbd5e1' }}>Şifre</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                {...register('password')}
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="••••••"
                style={{
                  paddingLeft: '38px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  color: '#fff'
                }}
                disabled={loading}
              />
            </div>
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px', display: 'flex', justifyContent: 'center', gap: '8px' }}
            disabled={loading}
          >
            {loading ? 'Giriş Yapılıyor...' : (
              <>
                <LogIn size={16} /> Giriş Yap
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
