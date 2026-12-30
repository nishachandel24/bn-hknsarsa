import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  RiMapPinLine,
  RiMailLine,
  RiArrowRightUpLine,
  RiMenuLine,
  RiCloseLine,
} from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/HKNSarsa/brand/logo.png';
import './hknSarsaHeader.css';
import NotificationsBell from './NotificationsBell'

const OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];

export default function HknSarsaHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isRegisteredPlayer = Boolean(
    user &&
      !['club', 'visitor', 'open_event_player'].includes(String(user.role || '').toLowerCase()) &&
      (user.memberId ||
        user.registration?.memberId ||
        user.registration?.fullName ||
        OWNER_EMAILS.includes(String(user.email || '').toLowerCase()))
  );

  const navItems = [
    { label: 'Home', to: '/', end: true },
    { label: 'About', to: '/about' },
    { label: 'Gallery', to: '/gallery' },
    { label: 'Players', to: '/players' },
    ...(isRegisteredPlayer ? [{ label: 'Attendance', to: '/attendance' }] : []),
    { label: 'Coach', to: '/#trainer' },
    { label: 'Upcoming Events', to: '/events' },
    { label: 'Training', to: '/training' },
    { label: 'Contact', to: '/contact' },
    ...(user && ['visitor', 'open_event_player'].includes(user.role) ? [{ label: 'Switch Role', to: '/switch-role' }] : []),
    ...(user && (['coach', 'owner', 'admin'].includes(user.role) || ['hknsarsa@gmail.com', 'nisha070706@gmail.com'].includes(String(user?.email || '').toLowerCase())) ? [{ label: 'Verifications', to: '/verifications' }] : []),
    ...(user && !['owner', 'visitor', 'open_event_player', 'coach'].includes(String(user.role || '').toLowerCase()) ? [{ label: 'Profile', to: '/profile?tab=id-card' }] : []),
  ];

  
  const scrollToSection = (hashId) => {
    const el = document.getElementById(hashId);
    if (!el) return false;
    const y = el.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    return true;
  };

  const handleNavClick = (e, to) => {
    setMenuOpen(false);
    if (to && to.includes('#')) {
      const hashId = to.split('#')[1];
      e.preventDefault();
      if (window.location.pathname === '/') {
        window.history.replaceState(null, '', `/#${hashId}`);
        scrollToSection(hashId);
      } else {
        navigate(`/#${hashId}`);
        let tries = 0;
        const timer = setInterval(() => {
          if (scrollToSection(hashId) || ++tries > 25) {
            clearInterval(timer);
          }
        }, 100);
      }
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    if (typeof logout === 'function') {
      await logout();
    }
    navigate('/');
  };

  return (
    <header className="hkn-hdr-wrap">
      <style>{`
        header, .hkn-hdr, .hkn-hdr-wrap {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          width: 100% !important;
          z-index: 9999 !important;
        }
        body { padding-top: 96px !important; }
        .hkn-hdr-spacer {
          display: none;
        }
      `}</style>

      <div className="hkn-hdr-topbar">
        <div className="hkn-hdr-topbar-inner">
          <span className="hkn-hdr-topbar-item">
            <RiMapPinLine size={13} /> VPO Sarsa, Pehowa, Kurukshetra
          </span>
          <span className="hkn-hdr-topbar-mid">
            Free handball coaching for emerging talent
          </span>
          <a href="mailto:hknsarsa@gmail.com" className="hkn-hdr-topbar-item">
            <RiMailLine size={13} /> hknsarsa@gmail.com
          </a>
        </div>
      </div>

      <div className="hkn-hdr-main">
        <Link to="/" className="hkn-hdr-brand" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="HKN Sarsa Logo" className="hkn-hdr-logo" />
          <span className="hkn-hdr-brand-text">
            <span className="hkn-hdr-brand-title">HKN SARSA</span>
            <span className="hkn-hdr-brand-sub">Handball Khel Nursery</span>
          </span>
        </Link>

        <nav className="hkn-hdr-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              onClick={(e) => handleNavClick(e, item.to)}
              className={({ isActive }) => `hkn-hdr-link${item.to.includes('#') ? (window.location.hash === '#' + item.to.split('#')[1] ? ' active' : '') : (isActive && !window.location.hash ? ' active' : '')}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hkn-hdr-actions">
          {!user ? (
            <>
              <Link to="/login" className="hkn-hdr-login">
                Login
              </Link>
              <Link to="/register" className="hkn-hdr-cta">
                Register <RiArrowRightUpLine size={15} />
              </Link>
            </>
          ) : (
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <NotificationsBell />
              <button
              type="button"
              onClick={handleLogout}
              className="hkn-hdr-cta hkn-hdr-cta-logout"
            >
              Logout <RiArrowRightUpLine size={15} />
            </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="hkn-hdr-burger"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <RiCloseLine size={22} /> : <RiMenuLine size={22} />}
        </button>
      </div>

      <div className={`hkn-hdr-mobile-panel${menuOpen ? ' open' : ''}`}>
        <div className="hkn-hdr-mobile-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              onClick={(e) => handleNavClick(e, item.to)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="hkn-hdr-mobile-actions">
          {!user ? (
            <>
              <Link
                to="/login"
                className="hkn-hdr-login"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hkn-hdr-cta"
                onClick={() => setMenuOpen(false)}
              >
                Register <RiArrowRightUpLine size={15} />
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="hkn-hdr-cta hkn-hdr-cta-logout"
            >
              Logout <RiArrowRightUpLine size={15} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
