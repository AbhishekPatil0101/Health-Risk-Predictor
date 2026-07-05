import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', label: 'Dashboard',  icon: '🏠' },
  { path: '/predict',   label: 'Predict',    icon: '🔍' },
  { path: '/report',    label: 'Reports',    icon: '📊' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = localStorage.getItem('hrp_user');

  const logout = () => {
    localStorage.removeItem('hrp_user');
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span>🩺</span> HealthPredict
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <div
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span> {item.label}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginBottom: 10, padding: '0 4px' }}>
          👤 {user}
        </div>
        <button className="btn btn-outline" style={{ width: '100%', padding: '9px' }} onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}