export function OrderStatusBadge({ status }) {
  const map = {
    pending: { label: 'Pending', cls: 'badge-pending' },
    confirmed: { label: 'Confirmed', cls: 'badge-confirmed' },
    preparing: { label: '🔥 Preparing', cls: 'badge-preparing' },
    ready: { label: '✅ Ready!', cls: 'badge-ready' },
    completed: { label: 'Completed', cls: 'badge-completed' },
    cancelled: { label: 'Cancelled', cls: 'badge-cancelled' },
  };
  const { label, cls } = map[status] || map.pending;
  return <span className={`badge ${cls}`}>{label}</span>;
}

export function OrderCard({ order, onClick }) {
  const date = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  return (
    <div className="card" onClick={onClick} style={{
      padding: '14px 16px', cursor: 'pointer', transition: 'border-color 0.2s',
      borderRadius: 'var(--radius-lg)',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-hover)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Order #{order.id}</span>
        <OrderStatusBadge status={order.status} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '2px' }}>{date}</p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {order.payment_method?.toUpperCase()} · {order.payment_status}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '16px', fontWeight: 600, color: 'var(--rose)' }}>₹{order.total_amount}</p>
          {(order.status === 'confirmed' || order.status === 'preparing') && (
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>⏱ ~{order.estimated_time} min</p>
          )}
        </div>
      </div>
    </div>
  );
}
