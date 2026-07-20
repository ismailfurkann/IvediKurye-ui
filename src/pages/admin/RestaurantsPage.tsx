import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Eye, Plus, Search, Store, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { restaurantsApi } from '../../api/restaurants';
import { getApiErrorMessage } from '../../api/client';
import type { Restaurant } from '../../types/api';

type RestaurantForm = {
  name: string;
  email: string;
  phone: string;
};

export default function AdminRestaurantsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<RestaurantForm>({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['restaurants', search, statusFilter],
    queryFn: () => restaurantsApi.getAll({ search: search || undefined, status: statusFilter || undefined, size: 100 }),
  });

  const restaurants = useMemo(() => query.data?.content || [], [query.data?.content]);
  const activeCount = useMemo(() => restaurants.filter((restaurant) => restaurant.status === 'ACTIVE').length, [restaurants]);

  const handleToggleStatus = async (restaurant: Restaurant) => {
    setSaving(true);
    setMutationError(null);
    try {
      await restaurantsApi.setStatus(restaurant.id, restaurant.status === 'ACTIVE' ? 'PASSIVE' : 'ACTIVE');
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!form.name || !form.email) return;
    setSaving(true);
    setMutationError(null);
    try {
      await restaurantsApi.create({ name: form.name, email: form.email, phone: form.phone || null });
      setForm({ name: '', email: '', phone: '' });
      setShowAdd(false);
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const fields: Array<{ key: keyof RestaurantForm; label: string; placeholder: string; type: string }> = [
    { key: 'name', label: 'Restoran Adı *', placeholder: 'Burger House', type: 'text' },
    { key: 'email', label: 'E-posta *', placeholder: 'info@restoran.com', type: 'email' },
    { key: 'phone', label: 'Telefon', placeholder: '+90 216 000 00 00', type: 'tel' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <Store size={22} color="#6366F1" /> Restoranlar
          </h1>
          <p style={{ color: '#64748B', margin: '4px 0 0' }}>{restaurants.length} restoran, {activeCount} aktif</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={16} /> Restoran Ekle</button>
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{mutationError}</div>}
      {query.error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{getApiErrorMessage(query.error)}</div>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8' }} />
          <input className="form-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Restoran ara..." style={{ paddingLeft: 36 }} />
        </div>
        <select className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">Tüm Durumlar</option>
          <option value="ACTIVE">Aktif</option>
          <option value="PASSIVE">Pasif</option>
          <option value="PENDING">Beklemede</option>
          <option value="SUSPENDED">Askıda</option>
        </select>
      </div>

      {query.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : restaurants.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Restoran</th>
                <th>İletişim</th>
                <th>Şube</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((restaurant) => (
                <tr key={restaurant.id}>
                  <td><strong>{restaurant.name}</strong><br /><span style={{ color: '#64748B' }}>{restaurant.ownerName || '-'}</span></td>
                  <td>{restaurant.email || '-'}<br /><span style={{ color: '#64748B' }}>{restaurant.phone || '-'}</span></td>
                  <td>{restaurant.branchCount}</td>
                  <td>{restaurant.status}</td>
                  <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => navigate(`/admin/restaurants/${restaurant.id}`)}><Eye size={14} /> Detay</button>
                    <button className="btn btn-sm btn-secondary" disabled={saving} onClick={() => handleToggleStatus(restaurant)}>
                      {restaurant.status === 'ACTIVE' ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                      {restaurant.status === 'ACTIVE' ? 'Pasifleştir' : 'Aktifleştir'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 440 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Yeni Restoran Ekle</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            {fields.map((field) => (
              <div className="form-group" key={field.key}>
                <label className="form-label">{field.label}</label>
                <input className="form-input" type={field.type} value={form[field.key]} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
              </div>
            ))}
            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving ? 'Ekleniyor...' : 'Restoran Ekle'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
