import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home, Clipboard, DollarSign, User,
  CheckCircle, XCircle, Phone, MapPin, Compass,
  Power, Coffee, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { couriersApi } from '../../api/couriers';
import { assignmentsApi } from '../../api/assignments';
import { formatCurrency, callPhone, openMapsUrl, VEHICLE_LABELS } from '../../utils/format';
import type { Assignment, AvailabilityStatus } from '../../types/api';

export default function CourierHome() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [failReason, setFailReason] = useState('');
  const [showFailModal, setShowFailModal] = useState(false);

  const courierId = user?.courierId;

  // Query Courier Profile
  const { data: profile } = useQuery({
    queryKey: ['courier', 'profile', courierId],
    queryFn: () => couriersApi.getById(courierId || ''),
    enabled: !!courierId,
  });

  // Query Active Assignment
  const { data: activeAssignment } = useQuery({
    queryKey: ['assignments', 'active', 'me'],
    queryFn: async () => {
      const res = await assignmentsApi.getActive();
      // Get the active assignment for currently logged in courier
      return res.content.find((a) => a.courierId === courierId) || null;
    },
    refetchInterval: 8000, // Refetch every 8s
  });

  // Mutation for updating availability
  const availabilityMutation = useMutation({
    mutationFn: (status: AvailabilityStatus) => couriersApi.updateAvailability(status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courier', 'profile'] });
      queryClient.invalidateQueries({ queryKey: ['couriers'] });
    }
  });

  // Action Mutations
  const acceptMutation = useMutation({
    mutationFn: (id: Assignment['id']) => assignmentsApi.accept(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: (id: Assignment['id']) => assignmentsApi.reject(id, rejectReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setShowRejectModal(false);
      setRejectReason('');
    }
  });

  const pickupMutation = useMutation({
    mutationFn: (id: Assignment['id']) => assignmentsApi.pickup(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  });

  const deliverMutation = useMutation({
    mutationFn: (id: Assignment['id']) => assignmentsApi.deliver(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  });

  const failMutation = useMutation({
    mutationFn: (id: Assignment['id']) => assignmentsApi.fail(id, failReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      setShowFailModal(false);
      setFailReason('');
    }
  });

  const handleAvailabilityToggle = () => {
    if (!profile) return;
    const nextStatus = profile.availability === 'AVAILABLE' ? 'OFFLINE' : 'AVAILABLE';
    availabilityMutation.mutate(nextStatus);
  };

  const handleBreakToggle = () => {
    if (!profile) return;
    const nextStatus = profile.availability === 'ON_BREAK' ? 'AVAILABLE' : 'ON_BREAK';
    availabilityMutation.mutate(nextStatus);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      paddingBottom: '80px',
      position: 'relative',
      fontFamily: 'Inter, sans-serif'
    }}>
      
      {/* Mobile Top Header */}
      <header style={{
        background: '#fff',
        padding: '16px',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: '38px',
            height: '38px',
            background: 'var(--accent)',
            color: '#fff',
            borderRadius: '50%',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '15px'
          }}>
            {profile?.fullName ? profile.fullName[0].toUpperCase() : 'K'}
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0a1d39' }}>{profile?.fullName}</div>
            <div style={{ fontSize: '11px', color: '#64748b' }}>{profile ? VEHICLE_LABELS[profile.vehicleType] : 'Kurye'}</div>
          </div>
        </div>

        {/* Quick Toggles */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={handleBreakToggle}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              background: profile?.availability === 'ON_BREAK' ? '#FFFBEB' : '#f1f5f9',
              border: `1px solid ${profile?.availability === 'ON_BREAK' ? '#F59E0B' : '#cbd5e1'}`,
              color: profile?.availability === 'ON_BREAK' ? '#F59E0B' : '#475569'
            }}
          >
            <Coffee size={12} /> {profile?.availability === 'ON_BREAK' ? 'Molada' : 'Mola'}
          </button>
          
          <button
            onClick={handleAvailabilityToggle}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              background: profile?.availability === 'AVAILABLE' ? '#ECFDF5' : '#FEF2F2',
              border: `1px solid ${profile?.availability === 'AVAILABLE' ? '#10B981' : '#EF4444'}`,
              color: profile?.availability === 'AVAILABLE' ? '#10B981' : '#EF4444'
            }}
          >
            <Power size={12} /> {profile?.availability === 'AVAILABLE' ? 'Açık' : 'Kapalı'}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Verification Status Banner if PENDING */}
        {profile?.approvalStatus === 'PENDING' && (
          <div className="alert alert-warning" style={{ margin: 0, fontSize: '12.5px', display: 'flex', gap: '8px' }}>
            <AlertTriangle size={18} />
            <div>
              <b>Üyelik Onayı Bekleniyor</b>
              <div style={{ fontSize: '11px', marginTop: '2px', opacity: 0.8 }}>Hesabınız admin tarafından onaylandıktan sonra göreve başlayabilirsiniz.</div>
            </div>
          </div>
        )}

        {/* Active Assignment Card */}
        {activeAssignment ? (
          <div className="card" style={{ padding: '16px', border: '1px solid #cbd5e1', boxShadow: 'var(--shadow-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--accent)' }}>AKTİF GÖREV</span>
              <span className="badge badge-ready">#{activeAssignment.orderCode}</span>
            </div>

            {/* Restaurant Detail */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <div style={{ fontSize: '20px' }}>🏬</div>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0a1d39' }}>{activeAssignment.restaurantName}</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>{activeAssignment.branchName}</div>
              </div>
            </div>

            {/* Customer Detail */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <MapPin size={16} color="#64748b" style={{ marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Müşteri Adresi</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0a1d39' }}>{activeAssignment.customerAddress}</div>
                  
                  {/* Map redirection helper */}
                  <a
                    href={openMapsUrl(activeAssignment.customerAddress || '')}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '11.5px',
                      color: 'var(--accent)',
                      fontWeight: 700,
                      marginTop: '4px'
                    }}
                  >
                    🗺️ Haritada Yol Tarifi Al
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Phone size={16} color="#64748b" style={{ marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Müşteri Telefon</div>
                  <a href={callPhone(activeAssignment.customerPhone || '')} style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent)' }}>
                    {activeAssignment.customerPhone} (Tıkla Ara)
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #e2e8f0', paddingTop: '8px', marginTop: '4px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Tutar / Ödeme</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0a1d39' }}>
                    {formatCurrency(activeAssignment.orderAmount || 0)} · <span style={{ color: 'var(--accent)' }}>{activeAssignment.paymentCollectionType}</span>
                  </div>
                </div>
              </div>

              {activeAssignment.notes && (
                <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', padding: '8px 10px', borderRadius: '6px', fontSize: '12px', color: '#92400E' }}>
                  📝 <b>Not:</b> {activeAssignment.notes}
                </div>
              )}
            </div>

            {/* GIGANTIC GIANT TOUCH BUTTONS (Min 48px height!) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeAssignment.status === 'ASSIGNED' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    className="btn btn-danger btn-lg"
                    onClick={() => setShowRejectModal(true)}
                    style={{ height: '52px', fontSize: '14.5px' }}
                  >
                    <XCircle size={18} /> Reddet
                  </button>
                  <button
                    className="btn btn-success btn-lg"
                    onClick={() => acceptMutation.mutate(activeAssignment.id)}
                    disabled={acceptMutation.isPending}
                    style={{ height: '52px', fontSize: '14.5px' }}
                  >
                    <CheckCircle size={18} /> Kabul Et
                  </button>
                </div>
              )}

              {activeAssignment.status === 'ACCEPTED' && (
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => pickupMutation.mutate(activeAssignment.id)}
                  disabled={pickupMutation.isPending}
                  style={{ height: '54px', fontSize: '15px', background: '#F97316', width: '100%' }}
                >
                  🚚 Restorandan Teslim Aldım
                </button>
              )}

              {activeAssignment.status === 'PICKED_UP' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    className="btn btn-success btn-lg"
                    onClick={() => deliverMutation.mutate(activeAssignment.id)}
                    disabled={deliverMutation.isPending}
                    style={{ height: '54px', fontSize: '15px', width: '100%' }}
                  >
                    🎉 Müşteriye Teslim Ettim
                  </button>
                  <button
                    className="btn btn-danger btn-lg"
                    onClick={() => setShowFailModal(true)}
                    style={{ height: '48px', fontSize: '13.5px', background: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}
                  >
                    ⚠️ Teslimat Başarısız / Hata
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty Active state: Show radar look and feel */
          <div className="card" style={{ padding: '40px 20px', textAlign: 'center', background: '#fff' }}>
            <div style={{ position: 'relative', width: '80px', height: '80px', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                background: 'rgba(255, 87, 34, 0.1)',
                animation: 'pulse-ready 2s infinite'
              }} />
              <Compass size={40} color="var(--accent)" className="badge-ready" style={{ animation: 'pulse-ready 1.5s infinite' }} />
            </div>

            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0a1d39' }}>
              {profile?.availability === 'AVAILABLE' ? 'Yeni Görev Aranıyor...' : 'Çalışmaya Başlayın'}
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', maxWidth: '280px', margin: '6px auto 0', lineHeight: 1.4 }}>
              {profile?.availability === 'AVAILABLE'
                ? 'Sistem şubenizden çıkan hazır siparişleri otomatik veya manuel olarak buraya iletecektir. Lütfen bekleyin.'
                : 'Sipariş alabilmek için lütfen yukarıdaki toggle butonunu kullanarak çalışma durumunuzu "Açık" yapın.'}
            </p>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '480px',
        height: '60px',
        background: '#fff',
        borderTop: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        zIndex: 100,
        boxShadow: '0 -4px 10px rgba(0,0,0,0.04)'
      }}>
        <NavLink to="/courier/home" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', fontWeight: 700, color: 'var(--accent)' }}>
          <Home size={18} />
          <span>Ana Sayfa</span>
        </NavLink>
        
        <NavLink to="/courier/assignments" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <Clipboard size={18} />
          <span>Görevler</span>
        </NavLink>
        
        <NavLink to="/courier/earnings" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <DollarSign size={18} />
          <span>Kazanç</span>
        </NavLink>
        
        <NavLink to="/courier/profile" className="btn-ghost" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: '10.5px', color: '#64748b' }}>
          <User size={18} />
          <span>Profil</span>
        </NavLink>
      </nav>

      {/* Reject Assignment Modal */}
      {showRejectModal && activeAssignment && (
        <div className="modal-overlay">
          <div className="modal" style={{ width: '90%', maxWidth: '380px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Görevi Reddet</h3>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Bu kurye atamasını reddetmek istediğinize emin misiniz? Lütfen gerekçe belirtin.
              </p>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Reddetme sebebi (Örn: Lastik patladı)"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={() => setShowRejectModal(false)}>Kapat</button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => rejectMutation.mutate(activeAssignment.id)}
                disabled={!rejectReason || rejectMutation.isPending}
              >
                Reddi Onayla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fail Assignment Modal */}
      {showFailModal && activeAssignment && (
        <div className="modal-overlay">
          <div className="modal" style={{ width: '90%', maxWidth: '380px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Teslimat Başarısız</h3>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                Bu teslimatı başarısız olarak işaretlemek üzeresiniz. Lütfen nedenini girin.
              </p>
              <div className="form-group">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Başarısızlık sebebi (Örn: Müşteri adreste yok)"
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={() => setShowFailModal(false)}>Kapat</button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => failMutation.mutate(activeAssignment.id)}
                disabled={!failReason || failMutation.isPending}
              >
                Onayla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

