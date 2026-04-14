import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <div className="page" style={{ paddingTop: '24px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--rose-dark), var(--rose))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: '#fff',
          marginBottom: '12px', border: '3px solid var(--rose-faint)',
        }}>{initials}</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 600, marginBottom: '4px' }}>
          {user?.name}
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{user?.email}</p>
        {user?.role === 'admin' && (
          <span className="badge badge-preparing" style={{ marginTop: '8px' }}>Admin</span>
        )}
      </div>

      <div className="card" style={{ marginBottom: '12px' }}>
        {[
          { label: 'Full Name', value: user?.name },
          { label: 'Email', value: user?.email },
          { label: 'Phone', value: user?.phone || 'Not set' },
          { label: 'Member Since', value: user ? new Date(user.created_at || Date.now()).toLocaleDateString('en-IN') : '—' },
        ].map((row, i, arr) => (
          <div key={row.label} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '14px 16px',
            borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
          }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{row.label}</span>
            <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>{row.value}</span>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <button onClick={() => navigate('/orders')}
          style={{ width: '100%', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            color: 'var(--text-primary)', cursor: 'pointer', fontSize: '14px',
            borderBottom: '1px solid var(--border)', background: 'none' }}>
          <span>📋 My Orders</span>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
        </button>
        {user?.role === 'admin' && (
          <button onClick={() => navigate('/admin')}
            style={{ width: '100%', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              color: 'var(--text-primary)', cursor: 'pointer', fontSize: '14px',
              background: 'none' }}>
            <span>⚙️ Admin Panel</span>
            <span style={{ color: 'var(--text-muted)' }}>→</span>
          </button>
        )}
      </div>

      <button className="btn btn-outline" onClick={handleLogout}
        style={{ width: '100%', padding: '14px', borderColor: 'rgba(200,52,74,0.3)' }}>
        Sign Out
      </button>

      <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '11px', color: 'var(--text-hint)' }}>
        Smart Canteen v1.0 · Built with ❤️
      </p>
    </div>
  );
}
