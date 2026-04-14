import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const navItems = [
  { path: '/', icon: '🏠', label: 'Menu' },
  { path: '/cart', icon: '🛒', label: 'Cart' },
  { path: '/orders', icon: '📋', label: 'Orders' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(10,5,6,0.95)', backdropFilter: 'blur(16px)',
      borderTop: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      paddingBottom: 'var(--safe-bottom)',
      height: 'calc(var(--nav-height) + var(--safe-bottom))',
    }}>
      {navItems.map(item => {
        const active = location.pathname === item.path ||
          (item.path === '/orders' && location.pathname.startsWith('/orders'));
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: '4px', padding: '8px 0', position: 'relative',
              color: active ? 'var(--rose)' : 'var(--text-muted)',
              transition: 'color 0.2s',
            }}
          >
            <span style={{ fontSize: '20px', position: 'relative' }}>
              {item.icon}
              {item.path === '/cart' && count > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -6,
                  background: 'var(--rose)', color: '#fff',
                  fontSize: '9px', fontWeight: 700,
                  width: 16, height: 16, borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '2px solid var(--bg-primary)',
                }}>{count > 9 ? '9+' : count}</span>
              )}
            </span>
            <span style={{ fontSize: '10px', fontWeight: active ? 500 : 400 }}>{item.label}</span>
            {active && (
              <span style={{
                position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
                width: 24, height: 2, background: 'var(--rose)', borderRadius: '0 0 2px 2px',
              }} />
            )}
          </button>
        );
      })}
    </nav>
  );
}
