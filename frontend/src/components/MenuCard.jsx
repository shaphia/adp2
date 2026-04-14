import { useCart } from '../context/CartContext';

const EMOJI_MAP = {
  'veg meals': '🍛', 'chicken biryani': '🍗', 'masala dosa': '🫓',
  'idli sambar': '🥣', 'vada': '🍩', 'samosa': '🥟',
  'bread omelette': '🍳', 'filter coffee': '☕', 'masala chai': '🍵',
  'badam milk': '🥛', 'gulab jamun': '🍮', 'kheer': '🍚',
};

export default function MenuCard({ item }) {
  const { items, addItem, updateQty } = useCart();
  const cartItem = items.find(i => i.id === item.id);
  const emoji = EMOJI_MAP[item.name.toLowerCase()] || '🍽️';

  return (
    <div className="card fade-in" style={{
      display: 'flex', gap: '12px', padding: '14px',
      borderRadius: 'var(--radius-lg)',
      opacity: item.is_available ? 1 : 0.5,
      position: 'relative', overflow: 'visible',
    }}>
      <div style={{
        width: 72, height: 72, borderRadius: 'var(--radius-md)', flexShrink: 0,
        background: 'var(--bg-elevated)', border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '32px',
      }}>{emoji}</div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginBottom: '4px' }}>
          <span className={`badge ${item.is_veg ? 'badge-veg' : 'badge-nonveg'}`}>
            {item.is_veg ? '🟢' : '🔴'}
          </span>
          {!item.is_available && (
            <span className="badge badge-cancelled" style={{ fontSize: '10px' }}>Unavailable</span>
          )}
        </div>
        <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '2px' }}>
          {item.name}
        </h3>
        {item.description && (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', lineHeight: 1.4,
            overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {item.description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--rose)' }}>₹{item.price}</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '6px' }}>
              ⏱ {item.prep_time}min
            </span>
          </div>
          {item.is_available && (
            cartItem ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', padding: '4px 8px' }}>
                <button onClick={() => updateQty(item.id, cartItem.quantity - 1)}
                  style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--rose)', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}>−</button>
                <span style={{ fontSize: '14px', fontWeight: 600, minWidth: '16px', textAlign: 'center' }}>
                  {cartItem.quantity}
                </span>
                <button onClick={() => updateQty(item.id, cartItem.quantity + 1)}
                  style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--rose)', fontSize: '16px', fontWeight: 700, cursor: 'pointer' }}>+</button>
              </div>
            ) : (
              <button onClick={() => addItem(item)} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '13px' }}>
                Add
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
