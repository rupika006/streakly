import { useState } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FiGrid, FiCalendar, FiCheckSquare, FiTarget,
  FiBarChart2, FiAward, FiLogOut, FiMenu, FiZap, FiUser, FiClock,
} from 'react-icons/fi';
import NotificationCenter from '../NotificationCenter';
import StreaklyLogo from '../common/StreaklyLogo';

const navItems = [
  { path: '/dashboard', icon: FiGrid,        label: 'Dashboard'  },
  { path: '/tasks',     icon: FiCheckSquare, label: 'Tasks'      },
  { path: '/focus',     icon: FiClock,       label: 'Focus Mode' },
  { path: '/calendar',  icon: FiCalendar,    label: 'Calendar'   },
  { path: '/goals',     icon: FiTarget,      label: 'Goals'      },
  { path: '/analytics', icon: FiBarChart2,   label: 'Analytics'  },
  { path: '/rewards',   icon: FiAward,       label: 'Rewards'    },
  { path: '/profile',   icon: FiUser,        label: 'Profile'    },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out. See you soon! 👋');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Notification daemon — renders null, just fires intervals */}
      <NotificationCenter />

      {/* ── Sidebar ────────────────────────────────── */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{ marginBottom: 40, paddingLeft: 4 }}>
          <StreaklyLogo size="md" variant="full" linkTo="/dashboard" />
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1 }}>
          <div style={{
            fontSize: 11, color: 'var(--slate)', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.1em',
            marginBottom: 12, paddingLeft: 16,
          }}>
            Core
          </div>
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User card + logout */}
        <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid var(--border-color)' }}>
          <NavLink to="/profile" className="user-card" title="View profile">
            <div style={{ position: 'relative' }}>
              <img
                src={user?.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(user?.name || 'user')}`}
                alt="User avatar"
                style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.05)' }}
              />
              <div style={{
                position: 'absolute', bottom: -2, right: -2,
                width: 14, height: 14,
                background: 'var(--emerald)',
                border: '2px solid var(--bg-secondary)',
                borderRadius: '50%',
              }} />
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {/* Name shown EXACTLY as stored — no transform */}
              <div style={{
                fontSize: 13, fontWeight: 700, color: 'var(--text-primary)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {user?.name}
              </div>
              <div style={{
                fontSize: 10, color: 'var(--slate)',
                display: 'flex', alignItems: 'center', gap: 4, marginTop: 4,
              }}>
                <FiZap size={10} color="var(--amber)" />
                {user?.streakCount || 0} Day Streak
              </div>
            </div>
          </NavLink>

          <button
            className="nav-item"
            onClick={handleLogout}
            style={{
              width: '100%', color: 'var(--slate)',
              background: 'transparent', border: 'none',
              cursor: 'pointer', marginTop: 8, fontSize: 13,
            }}
          >
            <FiLogOut size={16} />
            <span>Logout Workspace</span>
          </button>
        </div>
      </div>

      {/* ── Main content area ──────────────────────── */}
      <div className="page-content" style={{ flex: 1, marginLeft: 260, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* Sticky top navbar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          padding: '14px 40px',
          background: 'rgba(3,3,8,0.8)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid var(--border-color)',
        }}>
          {/* Mobile hamburger — hidden on desktop via CSS */}
          <button
            id="sidebar-toggle"
            className="btn-ghost"
            onClick={() => setSidebarOpen(true)}
            style={{ marginRight: 'auto', display: 'none' }}
            aria-label="Open sidebar"
          >
            <FiMenu size={20} />
          </button>

          {/* Clickable user pill → /profile */}
          <Link
            to="/profile"
            id="navbar-user-pill"
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '7px 14px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border-color)',
              borderRadius: 40,
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--indigo)';
              e.currentTarget.style.background = 'rgba(99,102,241,0.1)';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border-color)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            title="View your profile"
          >
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(user?.name || 'user')}`}
              alt="Your avatar"
              style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}
            />
            {/* Exact name from DB — no transforms */}
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {user?.name}
            </span>
            <FiUser size={13} style={{ color: 'var(--slate)' }} />
          </Link>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, padding: '40px' }}>
          <Outlet />
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #sidebar-toggle { display: flex !important; }
          .page-content { margin-left: 0 !important; }
          .sidebar { transform: translateX(-100%); transition: transform 0.3s ease; }
          .sidebar.open { transform: translateX(0); box-shadow: 20px 0 60px rgba(0,0,0,0.5); }
        }
      `}</style>
    </div>
  );
}
