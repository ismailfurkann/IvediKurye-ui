import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Globe, MapPin, Plus, Search, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { regionsApi } from '../../api/regions';
import { getApiErrorMessage } from '../../api/client';
import type { Region } from '../../types/api';

type RegionForm = {
  name: string;
  city: string;
  district: string;
};

export default function AdminRegionsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<RegionForm>({ name: '', city: 'İstanbul', district: '' });
  const [saving, setSaving] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['regions', statusFilter],
    queryFn: () => regionsApi.getAll({ status: statusFilter || undefined, size: 100 }),
  });

  const regions = useMemo(() => {
    const content = query.data?.content || [];
    if (!search) return content;
    const normalized = search.toLowerCase();
    return content.filter((region) =>
      region.name.toLowerCase().includes(normalized) ||
      region.district.toLowerCase().includes(normalized) ||
      region.city.toLowerCase().includes(normalized)
    );
  }, [query.data?.content, search]);

  const cities = useMemo(() => [...new Set(regions.map((region) => region.city))], [regions]);
  const activeCount = useMemo(() => regions.filter((region) => region.status === 'ACTIVE').length, [regions]);

  const refetch = async () => {
    await query.refetch();
  };

  const handleToggle = async (region: Region) => {
    setSaving(true);
    setMutationError(null);
    try {
      await regionsApi.toggleStatus(region.id);
      await refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!form.name || !form.district) return;
    setSaving(true);
    setMutationError(null);
    try {
      await regionsApi.create(form);
      setForm({ name: '', city: 'İstanbul', district: '' });
      setShowAdd(false);
      await refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const fields: Array<{ key: keyof RegionForm; label: string; placeholder: string }> = [
    { key: 'name', label: 'Bölge Adı *', placeholder: 'Kadıköy Merkez' },
    { key: 'district', label: 'İlçe *', placeholder: 'Kadıköy' },
    { key: 'city', label: 'Şehir', placeholder: 'İstanbul' },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <MapPin size={22} color="#6366F1" /> Bölgeler
          </h1>
          <p style={{ color: '#64748B', margin: '4px 0 0' }}>{regions.length} bölge, {activeCount} aktif</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={16} /> Bölge Ekle</button>
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{mutationError}</div>}
      {query.error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{getApiErrorMessage(query.error)}</div>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8' }} />
          <input className="form-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Bölge veya ilçe ara..." style={{ paddingLeft: 36 }} />
        </div>
        <select className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">Tüm Durumlar</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Pasif</option>
        </select>
      </div>

      {query.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : regions.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        cities.map((city) => (
          <section key={city} style={{ marginBottom: 20 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16 }}>
              <Globe size={16} color="#6366F1" /> {city}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {regions.filter((region) => region.city === city).map((region) => (
                <div key={region.id} className="card" style={{ padding: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{region.name}</div>
                      <div style={{ color: '#64748B', fontSize: 13 }}>{region.district}</div>
                    </div>
                    <span className={`status-badge ${region.status === 'ACTIVE' ? 'success' : 'neutral'}`}>
                      {region.status === 'ACTIVE' ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>
                  <button className="btn btn-sm btn-secondary" style={{ marginTop: 12 }} disabled={saving} onClick={() => handleToggle(region)}>
                    {region.status === 'ACTIVE' ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                    {region.status === 'ACTIVE' ? 'Pasifleştir' : 'Aktifleştir'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={(event) => event.target === event.currentTarget && setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3>Yeni Bölge Ekle</h3>
              <button className="btn btn-sm btn-secondary" onClick={() => setShowAdd(false)}><X size={16} /></button>
            </div>
            {fields.map((field) => (
              <div className="form-group" key={field.key}>
                <label className="form-label">{field.label}</label>
                <input className="form-input" value={form[field.key]} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} />
              </div>
            ))}
            <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving ? 'Ekleniyor...' : 'Bölge Ekle'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
