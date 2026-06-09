import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'auto',
    }}>
      <div style={{ width: 420, padding: '0 20px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div className="font-display" style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent)' }}>
            We<span style={{ color: 'var(--text)' }}>Furnish</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4, letterSpacing: 1.5, textTransform: 'uppercase' }}>
            Store Management
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: '#fff', border: '1px solid var(--border)',
          borderRadius: 16, padding: 36, boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        }}>
          <div className="font-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Welcome back</div>
          <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 28 }}>Sign in to your account</div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@wefurnish.com"
                required
                style={{ width: '100%' }}
                autoFocus
              />
            </div>
            <div>
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{ width: '100%' }}
              />
            </div>

            {error && (
              <div style={{
                background: '#fee2e2', border: '1px solid #fca5a5',
                borderRadius: 8, padding: '10px 14px',
                fontSize: 13, color: 'var(--red)',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '11px', fontSize: 15, marginTop: 4, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--muted)' }}>
          WeFurnish · Store Management System
        </div>
      </div>
    </div>
  );
}
