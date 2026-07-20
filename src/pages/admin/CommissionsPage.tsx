import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Clock, CreditCard, DollarSign, Search } from 'lucide-react';
import { commissionsApi } from '../../api/commissions';
import { getApiErrorMessage } from '../../api/client';
import { formatCurrency } from '../../utils/format';
import type { Commission } from '../../types/api';

export default function AdminCommissionsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [processingIds, setProcessingIds] = useState<Commission['id'][]>([]);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['commissions', 'admin', 'list'],
    queryFn: () => commissionsApi.getAll({ size: 100 }),
  });

  const commissions = useMemo(() => query.data?.content || [], [query.data?.content]);
  const filtered = useMemo(() => {
    const normalized = search.toLowerCase();
    return commissions.filter((commission) => {
      const matchesSearch = !search ||
        commission.courierName.toLowerCase().includes(normalized) ||
        commission.orderCode.toLowerCase().includes(normalized);
      const matchesStatus = !statusFilter || commission.status === statusFilter;
      const matchesPeriod = !periodFilter || commission.period === periodFilter;
      return matchesSearch && matchesStatus && matchesPeriod;
    });
  }, [commissions, periodFilter, search, statusFilter]);

  const periods = useMemo(() => [...new Set(commissions.map((commission) => commission.period))].sort().reverse(), [commissions]);
  const pending = filtered.filter((commission) => commission.status === 'PENDING');
  const pendingAmount = pending.reduce((sum, commission) => sum + commission.netAmount, 0);
  const paidAmount = filtered.filter((commission) => commission.status === 'PAID').reduce((sum, commission) => sum + commission.netAmount, 0);

  const pay = async (ids: Commission['id'][]) => {
    setProcessingIds(ids);
    setMutationError(null);
    try {
      await Promise.all(ids.map((id) => commissionsApi.pay(id)));
      await query.refetch();
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setProcessingIds([]);
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <DollarSign size={22} color="#6366F1" /> Komisyonlar
          </h1>
          <p style={{ color: '#64748B', margin: '4px 0 0' }}>Kurye komisyon ödemelerini yönetin.</p>
        </div>
        {pending.length > 0 && (
          <button className="btn btn-primary" disabled={processingIds.length > 0} onClick={() => pay(pending.map((commission) => commission.id))}>
            <CreditCard size={16} /> Tümünü Öde ({pending.length})
          </button>
        )}
      </div>

      {mutationError && <div className="alert alert-error" style={{ marginBottom: 14 }}>{mutationError}</div>}
      {query.error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{getApiErrorMessage(query.error)}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 18 }}>
        <div className="card" style={{ padding: 16 }}><Clock size={18} color="#F59E0B" /> <strong>{formatCurrency(pendingAmount)}</strong><br /><span>Bekleyen</span></div>
        <div className="card" style={{ padding: 16 }}><CheckCircle size={18} color="#10B981" /> <strong>{formatCurrency(paidAmount)}</strong><br /><span>Ödenen</span></div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8' }} />
          <input className="form-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Kurye veya sipariş kodu ara..." style={{ paddingLeft: 36 }} />
        </div>
        <select className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">Tüm Durumlar</option>
          <option value="PENDING">Bekliyor</option>
          <option value="PAID">Ödendi</option>
        </select>
        <select className="form-select" value={periodFilter} onChange={(event) => setPeriodFilter(event.target.value)}>
          <option value="">Tüm Dönemler</option>
          {periods.map((period) => <option key={period} value={period}>{period}</option>)}
        </select>
      </div>

      {query.isLoading ? (
        <div className="empty-state">Yükleniyor...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">Henüz kayıt bulunmuyor</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Kurye</th>
                <th>Sipariş</th>
                <th>Net</th>
                <th>Dönem</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((commission) => (
                <tr key={commission.id}>
                  <td>{commission.courierName}</td>
                  <td>{commission.orderCode}</td>
                  <td>{formatCurrency(commission.netAmount)}</td>
                  <td>{commission.period}</td>
                  <td>{commission.status}</td>
                  <td>
                    {commission.status === 'PENDING' && (
                      <button className="btn btn-sm btn-primary" disabled={processingIds.includes(commission.id)} onClick={() => pay([commission.id])}>Öde</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
