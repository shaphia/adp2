import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const titles = { '/': 'Smart Canteen', '/cart': 'Your Cart', '/orders': 'My Orders', '/profile': 'Profile', '/admin': 'Admin Panel' };

export default function TopBar() {
  const location = useNavigate ? useLocation() : { pathname: '/' };
  const navigate = useNavigate();
  const { user } = useAuth();

  const title = titles[location.pathname] || 'Smart Canteen';
  const canGoBack = !['/','/ cart','/orders','/profile','/admin'].includes(location.pathname) === false
    ? false : location.pathname.includes('/orders/') || !Object.keys(titles).includes(location.pathname);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(10,5,6,0.92)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      height: '56px', display: 'flex', alignItems: 'center',
      padding: '0 16px', gap: '12px',
    }}>
      {canGoBack && (
        <button onClick={() => navigate(-1)} style={{
          width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--bg-elevated)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
        }}>
          ←
        </button>
      )}
      <span style={{
        fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600,
        background: 'linear-gradient(135deg, #e0506a, #c8344a)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        flex: 1,
      }}>{title}</span>
      {user?.role === 'admin' && location.pathname !== '/admin' && (
        <button onClick={() => navigate('/admin')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
          Admin
        </button>
      )}
    </header>
  );
}
