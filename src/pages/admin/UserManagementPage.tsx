import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { usersApi } from '../../api/users';
import { restaurantsApi } from '../../api/restaurants';
import { branchesApi } from '../../api/branches';
import { regionsApi } from '../../api/regions';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import type { UserRole, UUID, VehicleType } from '../../types/api';
import type { ManagedUserRequest, UserManagementResponse, UserStatus } from '../../types/userManagement';

const roles: UserRole[] = ['PLATFORM_ADMIN', 'PLATFORM_MANAGER', 'RESTAURANT_OWNER', 'RESTAURANT_STAFF', 'COURIER'];
const statuses: UserStatus[] = ['ACTIVE', 'PASSIVE', 'BLOCKED'];
const vehicleTypes: VehicleType[] = ['MOTORBIKE', 'BICYCLE', 'CAR', 'WALKING'];

const roleLabel: Record<UserRole, string> = {
  PLATFORM_ADMIN: 'Platform Admin',
  PLATFORM_MANAGER: 'Platform Manager',
  RESTAURANT_OWNER: 'Restoran Sahibi',
  RESTAURANT_STAFF: 'Restoran Personeli',
  COURIER: 'Kurye',
};

const scopedRoles = (role?: UserRole): UserRole[] => {
  if (role === 'PLATFORM_MANAGER') return ['COURIER'];
  if (role === 'RESTAURANT_OWNER') return ['RESTAURANT_STAFF'];
  return roles;
};

export default function UserManagementPage() {
  const { user } = useAuth();
  const availableRoles = useMemo(() => scopedRoles(user?.role), [user?.role]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRole | ''>(availableRoles.length === 1 ? availableRoles[0] : '');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [page, setPage] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [resetUser, setResetUser] = useState<UserManagementResponse | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [temporaryPasswordAgain, setTemporaryPasswordAgain] = useState('');
  const [form, setForm] = useState<ManagedUserRequest>({
    fullName: '',
    email: '',
    phone: '',
    role: availableRoles[0],
    temporaryPassword: '',
    branchIds: [],
    courier: null,
  });

  const userQuery = useQuery({
    queryKey: ['users', 'managed', user?.role, user?.restaurantId, page, role, status, search],
    queryFn: () => {
      const effectiveRole = user?.role === 'PLATFORM_MANAGER' ? 'COURIER' : user?.role === 'RESTAURANT_OWNER' ? 'RESTAURANT_STAFF' : role || undefined;
      return usersApi.getAll({
        page,
        size: 20,
        search: search || undefined,
        role: effectiveRole,
        status: status || undefined,
        restaurantId: user?.role === 'RESTAURANT_OWNER' ? user.restaurantId || undefined : undefined,
      });
    },
  });

  const lookupQuery = useQuery({
    queryKey: ['users', 'managed', 'lookups', user?.role],
    queryFn: async () => {
      const [restaurantPage, activeRegions] = await Promise.all([
        user?.role === 'RESTAURANT_OWNER' ? restaurantsApi.getMine() : restaurantsApi.getAll({ page: 0, size: 100 }),
        regionsApi.getActive(),
      ]);
      return {
        restaurants: Array.isArray(restaurantPage) ? restaurantPage : restaurantPage.content,
        regions: activeRegions,
      };
    },
  });

  const selectedRestaurantId = form.restaurantId || (user?.role === 'RESTAURANT_OWNER' ? user.restaurantId || undefined : undefined);
  const branchQuery = useQuery({
    queryKey: ['branches', 'byRestaurant', selectedRestaurantId],
    enabled: Boolean(selectedRestaurantId),
    queryFn: () => branchesApi.getByRestaurant(selectedRestaurantId || ''),
  });

  const items = userQuery.data?.content || [];
  const totalPages = userQuery.data?.totalPages || 0;
  const loading = userQuery.isLoading;
  const restaurants = lookupQuery.data?.restaurants || [];
  const regions = lookupQuery.data?.regions || [];
  const branches = branchQuery.data || [];

  const updateForm = <K extends keyof ManagedUserRequest>(key: K, value: ManagedUserRequest[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validatePassword = (value?: string) => Boolean(value && value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value));

  const handleCreate = async () => {
    if (!validatePassword(form.temporaryPassword)) {
      setError('Temporary password en az 8 karakter, büyük/küçük harf, rakam ve özel karakter içermelidir.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload: ManagedUserRequest = {
        ...form,
        restaurantId: user?.role === 'RESTAURANT_OWNER' ? user.restaurantId || null : form.restaurantId || null,
        branchIds: form.role === 'RESTAURANT_STAFF' ? form.branchIds || [] : [],
        courier: form.role === 'COURIER' ? form.courier : null,
      };
      await usersApi.create(payload);
      setShowForm(false);
      setForm({ fullName: '', email: '', phone: '', role: availableRoles[0], temporaryPassword: '', branchIds: [], courier: null });
      await userQuery.refetch();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: UUID, nextStatus: UserStatus) => {
    if (!window.confirm(`Kullanıcı durumu ${nextStatus} yapılacak. Devam edilsin mi?`)) return;
    setSaving(true);
    try {
      await usersApi.setStatus(id, nextStatus);
      await userQuery.refetch();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetUser) return;
    if (temporaryPassword !== temporaryPasswordAgain || !validatePassword(temporaryPassword)) {
      setError('Şifreler eşleşmeli ve güçlü parola kuralını sağlamalıdır.');
      return;
    }
    setSaving(true);
    try {
      await usersApi.resetPassword(resetUser.id, temporaryPassword);
      setResetUser(null);
      setTemporaryPassword('');
      setTemporaryPasswordAgain('');
      await userQuery.refetch();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade">
      <div className="page-header">
        <div>
          <h1 className="page-title">{user?.role === 'RESTAURANT_OWNER' ? 'Personel Yönetimi' : user?.role === 'PLATFORM_MANAGER' ? 'Kurye Yönetimi' : 'Kullanıcı Yönetimi'}</h1>
          <p className="page-subtitle">Kullanıcılar gerçek backend sözleşmesiyle listelenir ve yönetilir.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((value) => !value)}>
          <Plus size={16} /> Yeni Kullanıcı
        </button>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}><ShieldAlert size={16} /> {error}</div>}

      <div className="filter-bar" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 11, color: '#94A3B8' }} />
          <input className="form-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ad, email veya telefon ara" style={{ paddingLeft: 36 }} />
        </div>
        {availableRoles.length > 1 && (
          <select className="form-select" value={role} onChange={(e) => setRole(e.target.value as UserRole | '')}>
            <option value="">Tüm roller</option>
            {availableRoles.map((item) => <option key={item} value={item}>{roleLabel[item]}</option>)}
          </select>
        )}
        <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tüm durumlar</option>
          {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button className="btn btn-secondary" onClick={() => userQuery.refetch()} disabled={loading}><RefreshCw size={16} /> Yenile</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-header"><h3>Yeni kullanıcı</h3></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <input className="form-input" placeholder="Ad soyad" value={form.fullName} onChange={(e) => updateForm('fullName', e.target.value)} />
            <input className="form-input" placeholder="Email" type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} />
            <input className="form-input" placeholder="Telefon" value={form.phone || ''} onChange={(e) => updateForm('phone', e.target.value)} />
            <input className="form-input" placeholder="Temporary password" type="password" value={form.temporaryPassword || ''} onChange={(e) => updateForm('temporaryPassword', e.target.value)} />
            <select className="form-select" value={form.role} onChange={(e) => updateForm('role', e.target.value as UserRole)}>
              {availableRoles.map((item) => <option key={item} value={item}>{roleLabel[item]}</option>)}
            </select>
            {(form.role === 'RESTAURANT_OWNER' || form.role === 'RESTAURANT_STAFF') && user?.role !== 'RESTAURANT_OWNER' && (
              <select className="form-select" value={form.restaurantId || ''} onChange={(e) => updateForm('restaurantId', e.target.value || null)}>
                <option value="">Restoran seç</option>
                {restaurants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            )}
            {form.role === 'RESTAURANT_STAFF' && (
              <select className="form-select" multiple value={(form.branchIds || []).map(String)} onChange={(e) => updateForm('branchIds', Array.from(e.target.selectedOptions).map((option) => option.value))}>
                {branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            )}
            {form.role === 'COURIER' && (
              <>
                <select className="form-select" value={form.courier?.vehicleType || 'MOTORBIKE'} onChange={(e) => updateForm('courier', { ...(form.courier || {}), vehicleType: e.target.value as VehicleType })}>
                  {vehicleTypes.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <input className="form-input" placeholder="Plaka" value={form.courier?.plateNumber || ''} onChange={(e) => updateForm('courier', { ...(form.courier || { vehicleType: 'MOTORBIKE' }), plateNumber: e.target.value })} />
                <select className="form-select" value={form.courier?.regionId || ''} onChange={(e) => updateForm('courier', { ...(form.courier || { vehicleType: 'MOTORBIKE' }), regionId: e.target.value || null })}>
                  <option value="">Bölge seç</option>
                  {regions.map((item) => <option key={item.id} value={item.id}>{item.city} / {item.district}</option>)}
                </select>
              </>
            )}
          </div>
          <p style={{ color: '#64748B', fontSize: 12, marginTop: 10 }}>Temporary password response içinde dönmez; güvenli kanaldan kullanıcıya iletilmelidir.</p>
          <button className="btn btn-primary" onClick={handleCreate} disabled={saving} style={{ marginTop: 12 }}>{saving ? 'Kaydediliyor...' : 'Oluştur'}</button>
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="empty-state">Yükleniyor...</div>
        ) : items.length === 0 ? (
          <div className="empty-state">Kayıt bulunamadı.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Kullanıcı</th>
                  <th>Telefon</th>
                  <th>Rol</th>
                  <th>Durum</th>
                  <th>Restoran / Şube</th>
                  <th>İlk şifre</th>
                  <th>Oluşturma</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.fullName}</strong><br /><span style={{ color: '#64748B' }}>{item.email}</span></td>
                    <td>{item.phone || '-'}</td>
                    <td>{roleLabel[item.role]}</td>
                    <td>{item.status}</td>
                    <td>{item.restaurantName || '-'}<br /><span style={{ color: '#64748B' }}>{item.branchNames?.join(', ') || '-'}</span></td>
                    <td>{item.mustChangePassword ? 'Bekliyor' : 'Tamamlandı'}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString('tr-TR')}</td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleStatus(item.id, item.status === 'ACTIVE' ? 'PASSIVE' : 'ACTIVE')}>{item.status === 'ACTIVE' ? 'Pasifleştir' : 'Aktifleştir'}</button>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleStatus(item.id, 'BLOCKED')}>Bloke</button>
                      <button className="btn btn-sm btn-primary" onClick={() => setResetUser(item)}>Şifre Sıfırla</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
          <button className="btn btn-secondary" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Önceki</button>
          <span style={{ alignSelf: 'center', color: '#64748B' }}>{page + 1} / {totalPages}</span>
          <button className="btn btn-secondary" disabled={page + 1 >= totalPages} onClick={() => setPage((value) => value + 1)}>Sonraki</button>
        </div>
      )}

      {resetUser && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 420 }}>
            <h3>{resetUser.fullName} için şifre sıfırla</h3>
            <input className="form-input" type="password" placeholder="Yeni temporary password" value={temporaryPassword} onChange={(e) => setTemporaryPassword(e.target.value)} />
            <input className="form-input" type="password" placeholder="Tekrar" value={temporaryPasswordAgain} onChange={(e) => setTemporaryPasswordAgain(e.target.value)} style={{ marginTop: 10 }} />
            <p style={{ fontSize: 12, color: '#64748B' }}>Plain password response beklenmez ve toast/console içinde gösterilmez.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-secondary" onClick={() => setResetUser(null)}>Vazgeç</button>
              <button className="btn btn-primary" onClick={handleResetPassword} disabled={saving}>Sıfırla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
