import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');

  // Strong password validation
  if (form.password.length < 8) {
    setError('Password must be at least 8 characters'); return;
  }
  if (!/[A-Z]/.test(form.password)) {
    setError('Password must contain at least one uppercase letter'); return;
  }
  if (!/[0-9]/.test(form.password)) {
    setError('Password must contain at least one number'); return;
  }
  if (!/[!@#$%^&*]/.test(form.password)) {
    setError('Password must contain at least one special character (!@#$%^&*)'); return;
  }
  if (form.password !== form.confirm) {
    setError('Passwords do not match'); return;
  }

  setLoading(true);
  try {
    const res = await fetch('http://127.0.0.1:5050/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.username, password: form.password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    navigate('/login');
  } catch {
    setError('Cannot connect to server. Is Flask running?');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>🩺 HealthPredict</h1>
        <p className="subtitle">Create a new account</p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text" placeholder="Choose a username"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" placeholder="Choose a password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password" placeholder="Repeat password"
              value={form.confirm}
              onChange={e => setForm({ ...form, confirm: e.target.value })}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="link-text">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}