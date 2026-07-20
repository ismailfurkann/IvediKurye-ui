import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, GitBranch, Plus, ShoppingBag, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { branchesApi } from '../../api/branches';
import { ordersApi } from '../../api/orders';
import { restaurantsApi } from '../../api/restaurants';
import { getApiErrorMessage } from '../../api/client';
import type { Restaurant } from '../../types/api';

type BranchForm = {
  name: string;
  address: string;
  district: string;
  city: string;
  phone: string;
};

export default function AdminRestaurantDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [branchForm, setBranchForm] = useState<BranchForm>({ name: '', address: '', district: '', city: 'İstanbul', phone: '' });
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['restaurants', 'detail', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const restaurantId = id || '';
      const [restaurant, branches, orders] = await Promise.all([
        restaurantsApi.getById(restaurantId),
        branchesApi.getByRestaurant(restaurantId),
        ordersApi.getAll({ restaurantId, size: 100 }),
      ]);
      return { restaurant, branches, orders: orders.content };
    },
  });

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

  const handleAddBranch = async () => {
    if (!id || !branchForm.name || !branchForm.address) return;
    setSaving(true);
    setMutationError(null);
    try {
      await branchesApi.create(id, {
        name: branchForm.name,
        address: branchForm.address,
        district: branchForm.district || null,
        city: branchForm.city || null,
        phone: branchForm.phone || null,
      });
      setBranchForm({ name: '', address: '', district: '', city: 'İstanbul', phone: '' });
      setShowAddBranch(false);
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const fields: Array<{ key: keyof BranchForm; label: string; placeholder: string }> = [
    { key: 'name', label: 'Şube Adı *', placeholder: 'Şube adı' },
    { key: 'address', label: 'Adres *', placeholder: 'Adres' },
    { key: 'district', label: 'İlçe', placeholder: 'İlçe' },
    { key: 'city', label: 'Şehir', placeholder: 'Şehir' },
    { key: 'phone', label: 'Telefon', placeholder: '+90 ...' },
  ];

  if (!id) return <div className="empty-state">Restoran id bulunamadı.</div>;
  if (query.isLoading) return <div className="empty-state">Yükleniyor...</div>;
  if (query.error) return <div className="alert alert-error">{getApiErrorMessage(query.error)}</div>;
  if (!query.data?.restaurant) return <div className="empty-state">Restoran bulunamadı.</div>;

  const { restaurant, branches, orders } = query.data;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <button className="btn btn-sm btn-secondary" onClick={() => navigate('/admin/restaurants')}><ArrowLeft size={15} /> Geri</button>

      <div className="card" style={{ marginTop: 16, padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>{restaurant.name}</h1>
            <p style={{ color: '#64748B', margin: '4px 0' }}>{restaurant.email || '-'} / {restaurant.phone || '-'}</p>
            <span className="status-badge neutral">{restaurant.status}</span>
          </div>
          <button className="btn btn-secondary" disabled={saving} onClick={() => handleToggleStatus(restaurant)}>
            {restaurant.status === 'ACTIVE' ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
            {restaurant.status === 'ACTIVE' ? 'Pasifleştir' : 'Aktifleştir'}
          </button>
        </div>
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginTop: 14 }}>{mutationError}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 16 }}>
        <div className="card" style={{ padding: 16 }}><GitBranch size={18} color="#6366F1" /> <strong>{branches.length}</strong><br />Şube</div>
        <div className="card" style={{ padding: 16 }}><ShoppingBag size={18} color="#6366F1" /> <strong>{orders.length}</strong><br />Sipariş</div>
      </div>

      <div className="card" style={{ marginTop: 16, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, margin: 0 }}>Şubeler</h2>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAddBranch(true)}><Plus size={14} /> Şube Ekle</button>
        </div>
        {branches.length === 0 ? (
          <div className="empty-state">Henüz kayıt bulunmuyor</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
            {branches.map((branch) => (
              <div key={branch.id} className="card" style={{ padding: 14 }}>
                <Building2 size={18} color="#6366F1" />
                <strong>{branch.name}</strong>
                <p style={{ color: '#64748B', fontSize: 13 }}>{branch.address}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddBranch && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setShowAddBranch(false)}>
          <div className="modal" style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Yeni Şube Ekle</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowAddBranch(false)}><X size={16} /></button>
            </div>
            {fields.map((field) => (
              <div className="form-group" key={field.key}>
                <label className="form-label">{field.label}</label>
                <input className="form-input" value={branchForm[field.key]} onChange={(event) => setBranchForm((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
              </div>
            ))}
            <button className="btn btn-primary" disabled={saving} onClick={handleAddBranch}>{saving ? 'Ekleniyor...' : 'Şube Ekle'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
