import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../api';

const PAYMENT_METHODS = [
  { id: 'cash', label: '💵 Cash', desc: 'Pay at counter' },
  { id: 'upi', label: '📱 UPI', desc: 'GPay, PhonePe, etc.' },
  { id: 'card', label: '💳 Card', desc: 'Debit / Credit' },
  { id: 'online', label: '🌐 Online', desc: 'Net banking' },
];

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, total } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('cash');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOrder = async () => {
    if (!items.length) return;
    setError(''); setLoading(true);
    try {
      const payload = {
        items: items.map(i => ({ menu_item_id: i.id, quantity: i.quantity })),
        payment_method: payment,
        notes,
      };
      const res = await ordersAPI.place(payload);
      clearCart();
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!items.length) return (
    <div className="page" style={{ paddingTop: '24px' }}>
      <div className="empty-state">
        <span className="icon">🛒</span>
        <h3>Your cart is empty</h3>
        <p>Add items from the menu to get started</p>
        <button className="btn btn-primary" onClick={() => navigate('/')} style={{ marginTop: '8px' }}>
          Browse Menu
        </button>
      </div>
    </div>
  );

  return (
    <div className="page" style={{ paddingTop: '16px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        {items.map(item => (
          <div key={item.id} className="card" style={{ padding: '14px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ fontSize: '24px', width: 44, textAlign: 'center' }}>🍽️</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '2px' }}>
                {item.name}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--rose)' }}>₹{item.price} each</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', padding: '4px 8px' }}>
                <button onClick={() => updateQty(item.id, item.quantity - 1)}
                  style={{ color: 'var(--rose)', fontSize: '16px', cursor: 'pointer', width: 20, textAlign: 'center' }}>−</button>
                <span style={{ fontSize: '14px', fontWeight: 600, minWidth: 16, textAlign: 'center' }}>{item.quantity}</span>
                <button onClick={() => updateQty(item.id, item.quantity + 1)}
                  style={{ color: 'var(--rose)', fontSize: '16px', cursor: 'pointer', width: 20, textAlign: 'center' }}>+</button>
              </div>
              <button onClick={() => removeItem(item.id)}
                style={{ color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer', padding: '4px' }}>✕</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '16px', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '12px' }}>
          Payment Method
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {PAYMENT_METHODS.map(m => (
            <button key={m.id} onClick={() => setPayment(m.id)}
              style={{
                padding: '10px 12px', borderRadius: 'var(--radius-md)', textAlign: 'left',
                background: payment === m.id ? 'rgba(200,52,74,0.1)' : 'var(--bg-elevated)',
                border: `1px solid ${payment === m.id ? 'var(--rose)' : 'var(--border)'}`,
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
              <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '2px' }}>{m.label}</p>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
          Special Instructions (optional)
        </label>
        <textarea className="input" rows={2} placeholder="e.g. Extra spicy, No onions..."
          value={notes} onChange={e => setNotes(e.target.value)}
          style={{ resize: 'none', lineHeight: 1.5 }} />
      </div>

      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Subtotal</span>
          <span style={{ color: 'var(--text-primary)', fontSize: '13px' }}>₹{total.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Convenience Fee</span>
          <span style={{ color: 'var(--success)', fontSize: '13px' }}>Free</span>
        </div>
        <div className="divider" style={{ margin: '0 0 12px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Total</span>
          <span style={{ fontWeight: 700, fontSize: '18px', color: 'var(--rose)' }}>₹{total.toFixed(2)}</span>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(200,52,74,0.1)', border: '1px solid rgba(200,52,74,0.3)',
          borderRadius: 'var(--radius-sm)', padding: '10px 12px',
          color: '#e05070', fontSize: '13px', marginBottom: '16px',
        }}>{error}</div>
      )}

      <button className="btn btn-primary" onClick={handleOrder} disabled={loading}
        style={{ width: '100%', padding: '16px', fontSize: '15px' }}>
        {loading ? <span className="spinner" /> : `Place Order · ₹${total.toFixed(2)}`}
      </button>
    </div>
  );
}
