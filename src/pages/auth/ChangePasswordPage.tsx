import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { authApi } from '../../api/auth';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Mevcut şifre zorunludur'),
    newPassword: z
      .string()
      .min(8, 'Yeni şifre en az 8 karakter olmalıdır')
      .regex(/[A-Z]/, 'En az bir büyük harf içermelidir')
      .regex(/[a-z]/, 'En az bir küçük harf içermelidir')
      .regex(/[0-9]/, 'En az bir rakam içermelidir')
      .regex(/[^A-Za-z0-9]/, 'En az bir özel karakter içermelidir'),
    confirmPassword: z.string().min(1, 'Yeni şifre tekrarı zorunludur'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Yeni şifreler eşleşmiyor',
  });

type PasswordForm = z.infer<typeof passwordSchema>;

const roleHome = (role?: string) => {
  switch (role) {
    case 'PLATFORM_ADMIN':
      return '/admin/dashboard';
    case 'PLATFORM_MANAGER':
      return '/manager/dashboard';
    case 'RESTAURANT_OWNER':
      return '/restaurant/dashboard';
    case 'RESTAURANT_STAFF':
      return '/change-password';
    case 'COURIER':
      return '/courier/home';
    default:
      return '/';
  }
};

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, token, setAuth, setToken, logout } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = async (form: PasswordForm) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await authApi.changePassword({
        currentPassword: form.oldPassword,
        newPassword: form.newPassword,
      });

      if (response && 'token' in response && response.token) {
        setToken(response.token, false);
        const freshUser = await authApi.me();
        setAuth(freshUser, response.token, false);
        reset();
        navigate(roleHome(freshUser.role), { replace: true });
        return;
      }

      try {
        const freshUser = await authApi.me();
        setAuth(freshUser, token, false);
        reset();
        navigate(roleHome(freshUser.role), { replace: true });
      } catch {
        logout();
        setSuccess('Şifreniz değiştirildi. Lütfen yeni şifrenizle tekrar giriş yapın.');
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#F1F5F9', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: 24, boxShadow: '0 20px 50px rgba(15, 23, 42, 0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div style={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 10, background: '#FFF3F0', color: '#FF5722' }}>
            <KeyRound size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Şifre Değiştir</h1>
            <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: 13 }}>
              {user?.mustChangePassword ? 'Devam etmek için ilk şifrenizi değiştirmeniz gerekir.' : 'Hesap şifrenizi güncelleyin.'}
            </p>
          </div>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 14 }}><ShieldAlert size={16} /> {error}</div>}
        {success && <div className="alert alert-success" style={{ marginBottom: 14 }}>{success}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Mevcut şifre</label>
            <input className={`form-input ${errors.oldPassword ? 'error' : ''}`} type="password" disabled={loading} {...register('oldPassword')} />
            {errors.oldPassword && <span className="form-error">{errors.oldPassword.message}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Yeni şifre</label>
            <input className={`form-input ${errors.newPassword ? 'error' : ''}`} type="password" disabled={loading} {...register('newPassword')} />
            {errors.newPassword && <span className="form-error">{errors.newPassword.message}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Yeni şifre tekrar</label>
            <input className={`form-input ${errors.confirmPassword ? 'error' : ''}`} type="password" disabled={loading} {...register('confirmPassword')} />
            {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
          </div>
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading} style={{ justifyContent: 'center' }}>
            {loading ? 'Kaydediliyor...' : 'Şifreyi Değiştir'}
          </button>
        </form>
      </div>
    </div>
  );
}
