import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import SystemBanner from './SystemBanner';

const links = [
  { to: '/tasks', label: 'Tasks', icon: '▦' },
  { to: '/analytics', label: 'Analytics', icon: '◔' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      setLogoutError(error.message);
    }
  };

  return (
    <div className="app-shell">
      <SystemBanner />
      <header className="topbar">
        <NavLink className="brand" to="/tasks" aria-label="PulseWorks AI home">
          <span className="brand-mark">P</span>
          <span>Pulse<span className="brand-light">Works</span><small>AI workspace</small></span>
        </NavLink>
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input aria-label="Search tasks" placeholder="Search tasks" onChange={(event) => window.dispatchEvent(new CustomEvent('pulseworks-search', { detail: event.target.value }))} />
          <kbd>⌘ K</kbd>
        </label>
        <div className="user-menu">
          <span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</span>
          <span className="user-name">{user?.name}</span>
          <button className="button button-quiet logout-button" type="button" onClick={handleLogout}>Log out</button>
        </div>
      </header>
      <div className="workspace">
        <aside className="sidebar">
          <p className="sidebar-label">WORKSPACE</p>
          <nav aria-label="Main navigation">
            {links.map((link) => (
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} key={link.to} to={link.to}>
                <span className="nav-icon" aria-hidden="true">{link.icon}</span>{link.label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <>
                <p className="sidebar-label sidebar-admin-label">MANAGE</p>
                <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/admin">
                  <span className="nav-icon" aria-hidden="true">♙</span>Admin
                </NavLink>
              </>
            )}
          </nav>
          <div className="sidebar-note">
            <span className="sidebar-note-icon">✦</span>
            <p><strong>Good work, together.</strong><br />Small steps make big progress.</p>
          </div>
        </aside>
        <main className="main-content">
          {logoutError && <p className="form-error" role="alert">{logoutError}</p>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
