import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Zap, Clock, MapPin, Star,
  AlertTriangle, Check, RefreshCw
} from 'lucide-react';
import { ordersApi } from '../../api/orders';
import { couriersApi } from '../../api/couriers';
import { assignmentsApi } from '../../api/assignments';
import { ApiError, getApiErrorMessage } from '../../api/client';
import { formatCurrency, calculateWaitingTime, VEHICLE_LABELS } from '../../utils/format';
import type { Order, UUID } from '../../types/api';

export default function ManagerDispatch() {
  const queryClient = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch pending dispatch orders
  const { data: readyOrdersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders', 'ready-for-dispatch'],
    queryFn: () => ordersApi.getReadyForDispatch(),
    refetchInterval: 15000,
  });

  // Fetch available couriers
  const { data: availableCouriers = [], isLoading: couriersLoading } = useQuery({
    queryKey: ['couriers', 'available'],
    queryFn: () => couriersApi.getAvailable(),
    refetchInterval: 10000, // 10s available courier refresh
  });

  const readyOrders = readyOrdersData?.content || [];

  // Sort orders: URGENT -> HIGH -> NORMAL
  const sortedOrders = [...readyOrders].sort((a, b) => {
    const priorityWeight = { URGENT: 3, HIGH: 2, NORMAL: 1 };
    const weightA = priorityWeight[a.priority] || 1;
    const weightB = priorityWeight[b.priority] || 1;
    if (weightB !== weightA) return weightB - weightA;
    // secondary sort: oldest submittedAt first
    const timeA = new Date(a.submittedAt || a.createdAt).getTime();
    const timeB = new Date(b.submittedAt || b.createdAt).getTime();
    return timeA - timeB;
  });

  const currentSelectedOrder = selectedOrder && sortedOrders.some((order) => order.id === selectedOrder.id)
    ? selectedOrder
    : sortedOrders[0] || null;

  // Mutation to Assign Courier
  const assignMutation = useMutation({
    mutationFn: ({ orderId, courierId }: { orderId: UUID; courierId: UUID }) =>
      assignmentsApi.assign(orderId, courierId),
    onSuccess: (data) => {
      setSuccessMessage(`Sipariş #${currentSelectedOrder?.orderCode} başarıyla kurye ${data.courierName} kişisine atandı.`);
      setErrorMessage(null);
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['couriers'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setSelectedOrder(null);

      // Dismiss success msg after 4s
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: unknown) => {
      if (err instanceof ApiError && err.status === 409) {
        // Concurrency error handling as requested
        setErrorMessage('Bu sipariş başka bir platform yöneticisi tarafından güncellendi veya kuryeye atandı! Liste yenileniyor.');
        setSuccessMessage(null);
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      } else {
        setErrorMessage(getApiErrorMessage(err) || 'Kurye ataması yapılırken hata oluştu.');
      }
    }
  });

  const handleAssign = (courierId: UUID) => {
    if (!currentSelectedOrder) return;
    assignMutation.mutate({ orderId: currentSelectedOrder.id, courierId });
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'MOTORBIKE': return '🏍️';
      case 'BICYCLE': return '🚲';
      case 'CAR': return '🚗';
      case 'WALKING': return '🚶';
      default: return '🏍️';
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 120px)',
      background: 'var(--dispatch-bg)',
      color: 'var(--dispatch-text)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      border: '1px solid var(--dispatch-border)',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Top Action Info */}
      <div style={{
        background: 'var(--dispatch-surface)',
        borderBottom: '1px solid var(--dispatch-border)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={18} color="var(--accent)" />
          <h2 style={{ fontSize: '15px', fontWeight: 700 }}>Canlı Dispatch Paneli</h2>
          <span style={{
            background: 'rgba(255, 87, 34, 0.15)',
            color: 'var(--accent)',
            fontSize: '11px',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: '10px'
          }}>{sortedOrders.length} Bekleyen</span>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="badge badge-ready" style={{ animation: 'pulse-ready 2s infinite' }}>
            <span className="badge-dot" style={{ background: '#10B981' }} />
            Canlı Bağlantı
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['orders'] });
              queryClient.invalidateQueries({ queryKey: ['couriers'] });
            }}
            style={{ color: '#fff', border: '1px solid var(--dispatch-border)', background: 'transparent' }}
          >
            <RefreshCw size={13} /> Yenile
          </button>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="alert alert-success" style={{ margin: '10px 20px', fontSize: '13px' }}>
          <Check size={16} /> {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="alert alert-error" style={{ margin: '10px 20px', fontSize: '13px' }}>
          <AlertTriangle size={16} /> {errorMessage}
        </div>
      )}

      {/* Main Board Split Layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* LEFT COLUMN: Pending Orders */}
        <div style={{
          width: '380px',
          borderRight: '1px solid var(--dispatch-border)',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(15, 23, 42, 0.4)'
        }}>
          <div style={{
            padding: '10px 16px',
            background: 'rgba(30, 41, 59, 0.5)',
            borderBottom: '1px solid var(--dispatch-border)',
            fontSize: '11px',
            textTransform: 'uppercase',
            fontWeight: 700,
            color: 'var(--dispatch-text-muted)',
            letterSpacing: '0.05em'
          }}>
            Atama Bekleyen Hazır Siparişler
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {ordersLoading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="skeleton skeleton-card" style={{ height: 100, background: 'var(--dispatch-surface)' }} />
              ))
            ) : sortedOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--dispatch-text-muted)' }}>
                <div style={{ fontSize: '32px', marginBottom: '10px' }}>🚴</div>
                <h4 style={{ fontSize: '13.5px', fontWeight: 600 }}>Henüz teslimata sunulan sipariş yok.</h4>
                <p style={{ fontSize: '11px', marginTop: '4px' }}>Restoranlar sipariş hazırlayıp teslimata sunduğunda anlık olarak buraya düşecektir.</p>
              </div>
            ) : (
              sortedOrders.map((o) => {
                const wait = calculateWaitingTime(o.submittedAt || o.createdAt);
                const isSelected = currentSelectedOrder?.id === o.id;
                
                return (
                  <div
                    key={o.id}
                    className={`dispatch-card ${isSelected ? 'selected' : ''} ${o.priority === 'URGENT' ? 'urgent' : ''}`}
                    onClick={() => {
                      setSelectedOrder(o);
                      setErrorMessage(null);
                    }}
                    style={{
                      background: isSelected ? 'rgba(255, 87, 34, 0.08)' : 'var(--dispatch-card)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--dispatch-border)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span className="dispatch-card-code">#{o.orderCode}</span>
                      <span style={{
                        fontSize: '9px',
                        fontWeight: 800,
                        color: o.priority === 'URGENT' ? '#ef4444' : o.priority === 'HIGH' ? '#f59e0b' : '#94a3b8',
                        border: `1px solid ${o.priority === 'URGENT' ? '#ef4444' : o.priority === 'HIGH' ? '#f59e0b' : '#334155'}`,
                        padding: '1px 6px',
                        borderRadius: '4px',
                        textTransform: 'uppercase'
                      }}>{o.priority}</span>
                    </div>

                    <div className="dispatch-card-restaurant">{o.restaurantName}</div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', color: 'var(--dispatch-text-muted)', marginBottom: '8px' }}>
                      <MapPin size={12} />
                      <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', width: '310px' }}>
                        {o.customerAddress}
                      </span>
                    </div>

                    <div className="dispatch-card-footer">
                      <span className="dispatch-card-amount">{formatCurrency(o.totalAmount)}</span>
                      <span className={`dispatch-card-time ${wait.isOverdue ? 'overdue' : ''}`}>
                        <Clock size={12} /> {wait.label}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Active selected order detail & Couriers */}
        <div style={{ flex: 1, display: 'flex', background: 'var(--dispatch-bg)' }}>
          {currentSelectedOrder ? (
            <>
              {/* Order quick specs */}
              <div style={{
                flex: 1,
                borderRight: '1px solid var(--dispatch-border)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                overflowY: 'auto'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff' }}>Sipariş Detayı</h3>
                    <div style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)', marginTop: 2 }}>
                      #{currentSelectedOrder.orderCode} · {currentSelectedOrder.restaurantName} - {currentSelectedOrder.branchName}
                    </div>
                  </div>
                  <span className={`badge ${currentSelectedOrder.priority === 'URGENT' ? 'badge-urgent' : currentSelectedOrder.priority === 'HIGH' ? 'badge-high' : 'badge-normal'}`}>
                    {currentSelectedOrder.priority === 'URGENT' ? '🚨 ACİL' : currentSelectedOrder.priority === 'HIGH' ? '⚡ Yüksek' : 'Normal'}
                  </span>
                </div>

                {/* Details list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--dispatch-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)' }}>Müşteri</span>
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>{currentSelectedOrder.customerName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)' }}>Müşteri Telefon</span>
                    <span style={{ fontSize: '13px', fontWeight: 600 }}>{currentSelectedOrder.customerPhone}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid var(--dispatch-border)', paddingTop: '8px', marginTop: '4px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)' }}>Teslimat Adresi</span>
                    <span style={{ fontSize: '12.5px', lineHeight: 1.4 }}>{currentSelectedOrder.customerAddress}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--dispatch-border)', paddingTop: '8px', marginTop: '4px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)' }}>Toplam Sipariş Tutarı</span>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent)' }}>{formatCurrency(currentSelectedOrder.totalAmount)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: 'var(--dispatch-text-muted)' }}>Ödeme Yöntemi</span>
                    <span style={{ fontSize: '12.5px', fontWeight: 700 }}>{currentSelectedOrder.paymentCollectionType}</span>
                  </div>
                  {currentSelectedOrder.notes && (
                    <div style={{ borderTop: '1px solid var(--dispatch-border)', paddingTop: '8px', fontSize: '12px', color: '#f59e0b' }}>
                      📝 <b>Not:</b> {currentSelectedOrder.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Available Couriers List */}
              <div style={{
                width: '360px',
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--dispatch-surface)'
              }}>
                <div style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid var(--dispatch-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--dispatch-text-muted)' }}>
                    Uygun Kuryeler
                  </span>
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    background: '#10B981',
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: '10px'
                  }}>{availableCouriers.length} Müsait</span>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {couriersLoading ? (
                    [1, 2, 3].map(i => (
                      <div key={i} className="skeleton skeleton-card" style={{ height: 60, background: 'var(--dispatch-card)' }} />
                    ))
                  ) : availableCouriers.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--dispatch-text-muted)' }}>
                      <AlertTriangle size={24} style={{ color: '#f59e0b', marginBottom: '8px' }} />
                      <h4 style={{ fontSize: '13px', fontWeight: 600 }}>Uygun kurye bulunamadı</h4>
                      <p style={{ fontSize: '11px', marginTop: '4px' }}>Şu an çevrimiçi ve müsait durumda olan kurye bulunmuyor.</p>
                    </div>
                  ) : (
                    availableCouriers.map((c) => (
                      <div
                        key={c.id}
                        className="courier-card"
                        style={{
                          background: 'var(--dispatch-card)',
                          border: '1px solid var(--dispatch-border)',
                          borderRadius: '8px',
                          padding: '10px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '20px' }}>{getVehicleIcon(c.vehicleType)}</span>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{c.fullName}</div>
                            <div style={{ fontSize: '11px', color: 'var(--dispatch-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Star size={10} fill="#f59e0b" color="#f59e0b" /> {c.rating} · {VEHICLE_LABELS[c.vehicleType]}
                            </div>
                            <div style={{ fontSize: '10.5px', color: 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                              💼 {c.activeAssignmentCount} aktif görev
                            </div>
                          </div>
                        </div>

                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAssign(c.id)}
                          disabled={assignMutation.isPending}
                          style={{ minHeight: '30px' }}
                        >
                          {assignMutation.isPending ? '...' : 'Ata'}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', flexDirection: 'column', padding: '40px', textAlign: 'center', justifyContent: 'center', color: 'var(--dispatch-text-muted)' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏁</div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>Seçili Sipariş Yok</h3>
              <p style={{ fontSize: '12px', marginTop: '6px', maxWidth: '300px' }}>
                Detayları görüntülemek ve kurye atamak için sol listeden bir sipariş kartı seçin.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
