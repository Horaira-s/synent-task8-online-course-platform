
import React, { useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom';

import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  X
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLearningWorkspace =
    pathname.startsWith('/dashboard') || pathname === '/teacher';
  const showSiteNavigation = pathname !== '/' && !isLearningWorkspace;
  const showSiteHeader =
    showSiteNavigation &&
    !(user && pathname.startsWith('/courses'));

  const signOut = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const close = () => setOpen(false);

  return (
    <>
      {showSiteHeader && <header className="topbar">
        <div className="nav-wrap">

          <Link to="/" className="logo" onClick={close}>
            <span className="logo-mark">N</span> nexa<span>.</span>
          </Link>

          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
          >
            {open ? <X /> : <Menu />}
          </button>

          <nav className={open ? 'nav-links show' : 'nav-links'}>

            <NavLink to="/courses" onClick={close}>
              Explore courses
            </NavLink>

            <NavLink to="/dashboard/projects" onClick={close}>
              Projects
            </NavLink>

            {user && (
              <NavLink to="/dashboard" onClick={close}>
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
            )}

            {user?.role === 'admin' && (
              <NavLink to="/admin" onClick={close}>
                Admin
              </NavLink>
            )}

            {user ? (
              <button className="nav-login" onClick={signOut}>
                <LogOut size={15} />
                Sign out
              </button>
            ) : (
              <>
                <NavLink to="/login" onClick={close}>
                  Log in
                </NavLink>

                <Link
                  className="nav-signup"
                  to="/register"
                  onClick={close}
                >
                  Get started <span>↗</span>
                </Link>
              </>
            )}

          </nav>
        </div>
      </header>}

      <Outlet />

      {showSiteNavigation && <footer className="footer">
        <div className="footer-inner">

          <Link to="/" className="logo">
            <span className="logo-mark">N</span> nexa<span>.</span>
          </Link>

          <p>Learn what moves you forward.</p>

          <small>
            © {new Date().getFullYear()} Nexa Academy ·
            Synent Internship Task 8
          </small>

        </div>
      </footer>}
    </>
  );
}
