import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100dvh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: '24px',
      background: 'radial-gradient(ellipse at top, #1a0810 0%, #0a0506 60%)',
    }}>
      <div style={{ width: '100%', maxWidth: '360px' }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>🌹</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700,
            background: 'linear-gradient(135deg, #e0506a, #c8344a)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Create Account</h1>
        </div>

        <div className="card" style={{ padding: '28px 24px' }}>
          {error && (
            <div style={{
              background: 'rgba(200,52,74,0.1)', border: '1px solid rgba(200,52,74,0.3)',
              borderRadius: 'var(--radius-sm)', padding: '10px 12px',
              color: '#e05070', fontSize: '13px', marginBottom: '16px',
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Arjun Kumar' },
              { key: 'email', label: 'Email', type: 'email', placeholder: 'arjun@student.edu' },
              { key: 'phone', label: 'Phone (optional)', type: 'tel', placeholder: '9876543210' },
              { key: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  {label}
                </label>
                <input className="input" type={type} placeholder={placeholder}
                  required={key !== 'phone'} value={form[key]} onChange={set(key)} />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ marginTop: '8px', width: '100%', padding: '14px' }}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--rose)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
