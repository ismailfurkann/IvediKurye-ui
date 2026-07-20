import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, GitBranch, Plus, Search, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { branchesApi } from '../../api/branches';
import { restaurantsApi } from '../../api/restaurants';
import { getApiErrorMessage } from '../../api/client';

type BranchForm = {
  name: string;
  address: string;
  district: string;
  city: string;
  phone: string;
  restaurantId: string;
};

const emptyForm = (restaurantId?: string): BranchForm => ({
  name: '',
  address: '',
  district: '',
  city: 'İstanbul',
  phone: '',
  restaurantId: restaurantId || '',
});

export default function AdminBranchesPage() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<BranchForm>(() => emptyForm(restaurantId));
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['branches', restaurantId || 'all', search],
    queryFn: async () => {
      const [branchPage, restaurant, restaurants] = await Promise.all([
        branchesApi.getAll({ restaurantId, search: search || undefined, size: 100 }),
        restaurantId ? restaurantsApi.getById(restaurantId) : Promise.resolve(null),
        restaurantsApi.getAll({ size: 100 }),
      ]);
      return { branches: branchPage.content, restaurant, restaurants: restaurants.content };
    },
  });

  const branches = useMemo(() => query.data?.branches || [], [query.data?.branches]);
  const activeCount = useMemo(() => branches.filter((branch) => branch.isActive).length, [branches]);

  const handleToggle = async (id: string) => {
    setSaving(true);
    setMutationError(null);
    try {
      await branchesApi.toggleStatus(id);
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!form.restaurantId || !form.name || !form.address) return;
    setSaving(true);
    setMutationError(null);
    try {
      await branchesApi.create(form.restaurantId, {
        name: form.name,
        address: form.address,
        district: form.district || null,
        city: form.city || null,
        phone: form.phone || null,
      });
      setForm(emptyForm(restaurantId));
      setShowAdd(false);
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

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          {restaurantId && (
            <button className="btn btn-sm btn-secondary" onClick={() => navigate(`/admin/restaurants/${restaurantId}`)}>
              <ArrowLeft size={15} /> Restorana Dön
            </button>
          )}
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: '12px 0 4px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <GitBranch size={22} color="#6366F1" />
            {query.data?.restaurant ? `${query.data.restaurant.name} - Şubeler` : 'Şubeler'}
          </h1>
          <p style={{ color: '#64748B', margin: 0 }}>{branches.length} şube, {activeCount} aktif</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Şube Ekle
        </button>
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{mutationError}</div>}
      {query.error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{getApiErrorMessage(query.error)}</div>}

      <div style={{ position: 'relative', marginBottom: 18 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8' }} />
        <input className="form-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Şube ara..." style={{ paddingLeft: 36 }} />
      </div>

      {query.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : branches.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {branches.map((branch) => (
            <div key={branch.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <Building2 size={20} color="#6366F1" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{branch.name}</div>
                    <div style={{ color: '#64748B', fontSize: 12 }}>{branch.restaurantName}</div>
                  </div>
                </div>
                <span className={`status-badge ${branch.isActive ? 'success' : 'neutral'}`}>{branch.isActive ? 'Aktif' : 'Pasif'}</span>
              </div>
              <p style={{ color: '#64748B', fontSize: 13 }}>{branch.address} {branch.district ? `, ${branch.district}` : ''} {branch.city ? `/ ${branch.city}` : ''}</p>
              <button className="btn btn-sm btn-secondary" disabled={saving} onClick={() => handleToggle(branch.id)}>
                {branch.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                {branch.isActive ? 'Pasifleştir' : 'Aktifleştir'}
              </button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 460 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Yeni Şube Ekle</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            {!restaurantId && (
              <select className="form-select" value={form.restaurantId} onChange={(event) => setForm((current) => ({ ...current, restaurantId: event.target.value }))}>
                <option value="">Restoran seçin...</option>
                {(query.data?.restaurants || []).map((restaurant) => <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>)}
              </select>
            )}
            {fields.map((field) => (
              <div className="form-group" key={field.key}>
                <label className="form-label">{field.label}</label>
                <input className="form-input" value={form[field.key]} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
              </div>
            ))}
            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving ? 'Ekleniyor...' : 'Şube Ekle'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
