import { NavLink, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchHealth, isDemoMode } from '../api/client';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '◈' },
  { to: '/energy', label: 'Energy', icon: '⚡' },
  { to: '/stations', label: 'Stations', icon: '⬡' },
  { to: '/users', label: 'Users', icon: '◉' },
  { to: '/insights', label: 'AI Insights', icon: '✦' },
];

export default function Layout() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  const isOnline = health?.status === 'ok';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">⚡</span>
          <div>
            <h1>EV Analytics</h1>
            <p>Charging Dashboard</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
            <span className="status-dot" />
            {isDemoMode ? 'Demo Mode' : isOnline ? 'API Connected' : 'API Offline'}
          </div>
          {health?.version && (
            <span className="version-tag">v{health.version}</span>
          )}
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
