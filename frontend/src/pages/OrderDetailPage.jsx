import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ordersAPI } from '../api';
import { OrderStatusBadge } from '../components/OrderCard';

const STATUS_STEPS = ['confirmed', 'preparing', 'ready', 'completed'];
const STATUS_LABELS = {
  confirmed: 'Order Confirmed', preparing: 'Being Prepared', ready: 'Ready for Pickup', completed: 'Picked Up'
};
const STATUS_ICONS = { confirmed: '✅', preparing: '🔥', ready: '🎉', completed: '✨' };

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = () => {
    ordersAPI.getById(id).then(r => setOrder(r.data)).catch(() => {});
    if (!loading) return;
    setLoading(false);
  };

  useEffect(() => {
    ordersAPI.getById(id).then(r => { setOrder(r.data); setLoading(false); }).catch(() => setLoading(false));
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
      <span className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );
  if (!order) return (
    <div className="empty-state"><span className="icon">❌</span><h3>Order not found</h3></div>
  );

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="page" style={{ paddingTop: '16px' }}>
      <div className="card" style={{ padding: '20px', marginBottom: '16px', textAlign: 'center' }}>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>Order #{order.id}</p>
        <OrderStatusBadge status={order.status} />
        {(order.status === 'confirmed' || order.status === 'preparing') && (
          <div style={{ marginTop: '12px' }}>
            <p style={{ fontSize: '28px', fontWeight: 700, color: 'var(--rose)' }}>{order.estimated_time} min</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>estimated preparation time</p>
          </div>
        )}
        {order.status === 'ready' && (
          <div style={{ marginTop: '12px' }}>
            <p style={{ fontSize: '36px' }}>🎉</p>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Your order is ready! Head to the counter.</p>
          </div>
        )}
      </div>

      {order.status !== 'cancelled' && (
        <div className="card" style={{ padding: '20px', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Order Progress</h3>
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', left: 12, top: 24, bottom: 24,
              width: 2, background: 'var(--border)', borderRadius: 1,
            }} />
            <div style={{
              position: 'absolute', left: 12, top: 24,
              width: 2, background: 'var(--rose)', borderRadius: 1,
              height: stepIndex <= 0 ? 0 : `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%`,
              transition: 'height 0.5s ease',
            }} />
            {STATUS_STEPS.map((step, idx) => {
              const done = idx <= stepIndex;
              return (
                <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '14px',
                  marginBottom: idx < STATUS_STEPS.length - 1 ? '20px' : 0, position: 'relative' }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', flexShrink: 0, zIndex: 1,
                    background: done ? 'var(--rose)' : 'var(--bg-elevated)',
                    border: `2px solid ${done ? 'var(--rose)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '12px', transition: 'all 0.3s',
                  }}>{done ? STATUS_ICONS[step] : ''}</div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: done ? 500 : 400,
                      color: done ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {STATUS_LABELS[step]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: '16px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '12px' }}>
          Items Ordered
        </h3>
        {(order.items || []).map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <p style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{item.name}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>₹{item.unit_price} × {item.quantity}</p>
            </div>
            <p style={{ fontWeight: 600, color: 'var(--rose)' }}>₹{item.subtotal}</p>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px' }}>
          <span style={{ fontWeight: 600 }}>Total</span>
          <span style={{ fontWeight: 700, color: 'var(--rose)', fontSize: '16px' }}>₹{order.total_amount}</span>
        </div>
      </div>

      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '10px' }}>
          Payment Info
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Method</span>
          <span style={{ fontSize: '13px', textTransform: 'uppercase', fontWeight: 500 }}>{order.payment_method}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Status</span>
          <span className={`badge ${order.payment_status === 'paid' ? 'badge-ready' : 'badge-pending'}`}>
            {order.payment_status}
          </span>
        </div>
        {order.notes && (
          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Notes: {order.notes}</span>
          </div>
        )}
      </div>
    </div>
  );
}
