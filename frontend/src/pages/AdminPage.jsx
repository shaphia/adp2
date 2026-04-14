import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI, menuAPI } from '../api';
import { OrderStatusBadge } from '../components/OrderCard';

const STATUS_NEXT = {
  pending: 'confirmed', confirmed: 'preparing', preparing: 'ready', ready: 'completed'
};

export default function AdminPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddItem, setShowAddItem] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category_id: '', prep_time: 10, is_veg: true });

  const fetchOrders = () => ordersAPI.getAll(statusFilter).then(r => setOrders(r.data)).catch(() => {});
  const fetchMenu = () => menuAPI.getAll().then(r => setMenu(r.data)).catch(() => {});
  const fetchStats = () => ordersAPI.getStats().then(r => setStats(r.data)).catch(() => {});

  useEffect(() => {
    menuAPI.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchOrders(), fetchStats(), fetchMenu()]).finally(() => setLoading(false));
    const interval = setInterval(() => { fetchOrders(); fetchStats(); }, 15000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  const advanceStatus = async (order) => {
    const next = STATUS_NEXT[order.status];
    if (!next) return;
    await ordersAPI.updateStatus(order.id, next);
    fetchOrders(); fetchStats();
  };

  const toggleAvail = async (item) => {
    await menuAPI.toggleAvailability(item.id, !item.is_available);
    fetchMenu();
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await menuAPI.create({ ...newItem, price: parseFloat(newItem.price) });
      setShowAddItem(false);
      setNewItem({ name: '', description: '', price: '', category_id: '', prep_time: 10, is_veg: true });
      fetchMenu();
    } catch (err) { alert(err.response?.data?.error || 'Failed to add item'); }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await menuAPI.delete(id);
    fetchMenu();
  };

  const STAT_CARDS = [
    { label: "Today's Orders", value: stats?.today_orders || 0, icon: '📋' },
    { label: "Today's Revenue", value: `₹${parseFloat(stats?.today_revenue || 0).toFixed(0)}`, icon: '💰' },
    { label: 'Active Orders', value: stats?.active_orders || 0, icon: '🔥' },
    { label: 'Ready Orders', value: stats?.ready_orders || 0, icon: '✅' },
  ];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '72px 16px 32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700,
          background: 'linear-gradient(135deg, #e0506a, #c8344a)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Admin Panel</h1>
        <button className="btn btn-ghost" onClick={() => navigate('/')} style={{ padding: '8px 14px', fontSize: '13px' }}>
          ← Back
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '20px' }}>
        {STAT_CARDS.map(s => (
          <div key={s.label} className="card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '18px' }}>{s.icon}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {s.label}
              </span>
            </div>
            <p style={{ fontSize: '24px', fontWeight: 700, color: 'var(--rose)' }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0', marginBottom: '16px', borderBottom: '1px solid var(--border)' }}>
        {['orders', 'menu'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '10px 20px', fontSize: '14px', fontWeight: tab === t ? 500 : 400,
            color: tab === t ? 'var(--rose)' : 'var(--text-muted)',
            borderBottom: `2px solid ${tab === t ? 'var(--rose)' : 'transparent'}`,
            cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.2s', background: 'none',
          }}>{t === 'orders' ? '📋 Orders' : '🍽️ Menu'}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : tab === 'orders' ? (
        <>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '16px', scrollbarWidth: 'none' }}>
            {['', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                style={{
                  flexShrink: 0, padding: '6px 14px', borderRadius: '20px', fontSize: '12px',
                  background: statusFilter === s ? 'var(--rose)' : 'var(--bg-elevated)',
                  color: statusFilter === s ? '#fff' : 'var(--text-secondary)',
                  border: `1px solid ${statusFilter === s ? 'var(--rose)' : 'var(--border)'}`,
                  cursor: 'pointer', whiteSpace: 'nowrap',
                }}>{s || 'All'}</button>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {orders.map(order => (
              <div key={order.id} className="card" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      #{order.id} · {order.user_name}
                    </span>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{order.user_email}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      {order.payment_method?.toUpperCase()} ·{' '}
                    </span>
                    <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--rose)' }}>
                      ₹{order.total_amount}
                    </span>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {STATUS_NEXT[order.status] && (
                    <button className="btn btn-primary" onClick={() => advanceStatus(order)}
                      style={{ padding: '8px 14px', fontSize: '12px' }}>
                      → {STATUS_NEXT[order.status]}
                    </button>
                  )}
                  {order.status === 'pending' && (
                    <button className="btn btn-outline" onClick={async () => {
                      await ordersAPI.updateStatus(order.id, 'cancelled');
                      fetchOrders();
                    }} style={{ padding: '8px 14px', fontSize: '12px', borderColor: 'rgba(200,52,74,0.3)', color: 'var(--rose)' }}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="empty-state"><span className="icon">📋</span><h3>No orders found</h3></div>
            )}
          </div>
        </>
      ) : (
        <>
          <div style={{ marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={() => setShowAddItem(!showAddItem)}>
              {showAddItem ? '✕ Cancel' : '+ Add Menu Item'}
            </button>
          </div>

          {showAddItem && (
            <div className="card" style={{ padding: '20px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>New Menu Item</h3>
              <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="input" placeholder="Item Name *" required
                  value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))} />
                <textarea className="input" placeholder="Description" rows={2}
                  value={newItem.description} onChange={e => setNewItem(p => ({ ...p, description: e.target.value }))}
                  style={{ resize: 'none' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input className="input" type="number" placeholder="Price ₹ *" required min="0" step="0.5"
                    value={newItem.price} onChange={e => setNewItem(p => ({ ...p, price: e.target.value }))} />
                  <input className="input" type="number" placeholder="Prep time (min)" min="1"
                    value={newItem.prep_time} onChange={e => setNewItem(p => ({ ...p, prep_time: parseInt(e.target.value) }))} />
                </div>
                <select className="input" value={newItem.category_id}
                  onChange={e => setNewItem(p => ({ ...p, category_id: e.target.value }))}>
                  <option value="">Select Category</option>
                  {categories.filter(c => c.name !== 'All').map(c => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={newItem.is_veg}
                    onChange={e => setNewItem(p => ({ ...p, is_veg: e.target.checked }))} />
                  Vegetarian
                </label>
                <button type="submit" className="btn btn-primary">Add Item</button>
              </form>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {menu.map(item => (
              <div key={item.id} className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '24px' }}>{item.is_veg ? '🟢' : '🔴'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: item.is_available ? 'var(--text-primary)' : 'var(--text-muted)',
                    textDecoration: item.is_available ? 'none' : 'line-through' }}>{item.name}</p>
                  <p style={{ fontSize: '12px', color: 'var(--rose)' }}>₹{item.price} · {item.prep_time}min · {item.category_name}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => toggleAvail(item)}
                    className={`btn ${item.is_available ? 'btn-ghost' : 'btn-primary'}`}
                    style={{ padding: '6px 10px', fontSize: '11px' }}>
                    {item.is_available ? 'Hide' : 'Show'}
                  </button>
                  <button onClick={() => deleteItem(item.id)}
                    style={{ padding: '6px 10px', fontSize: '11px', color: 'var(--rose)',
                      background: 'rgba(200,52,74,0.08)', border: '1px solid rgba(200,52,74,0.2)',
                      borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                    Del
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
