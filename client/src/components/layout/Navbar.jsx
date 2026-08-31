import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  Search,
  PenTool,
  Terminal,
  LayoutDashboard,
  User,
  Settings,
  LogOut,
  Hash,
  ChevronDown,
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync search input if URL params change
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <Terminal size={17} strokeWidth={2.5} />
          </div>
          <span>Hashnode</span>
          <span className="brand-badge">DEV</span>
        </Link>

        {/* Search */}
        <form className="nav-search-wrapper" onSubmit={handleSearchSubmit}>
          <Search className="nav-search-icon" />
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search engineering articles by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* Actions */}
        <div className="nav-actions">
          <Link to="/tags" className="btn btn-ghost btn-sm" title="Explore topics">
            <Hash size={15} />
            <span>Tags</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/editor/new" className="btn btn-primary btn-sm">
                <PenTool size={14} />
                <span>Write</span>
              </Link>

              {/* User menu dropdown */}
              <div style={{ position: 'relative' }} ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-full)',
                    padding: '3px 8px 3px 3px',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={
                      user?.avatarUrl ||
                      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'Dev')}&backgroundColor=0f172a`
                    }
                    alt={user?.name}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                    onError={(e) => {
                      e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || 'Dev')}&backgroundColor=0f172a`;
                    }}
                  />
                  <ChevronDown size={14} color="var(--ink-muted)" />
                </button>

                {isDropdownOpen && (
                  <div className="dropdown-menu">
                    <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border-subtle)', marginBottom: '0.35rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink-heading)' }}>
                        {user?.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
                        {user?.email}
                      </div>
                    </div>

                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <LayoutDashboard size={16} color="var(--ink-muted)" />
                      <span>My Dashboard</span>
                    </Link>

                    <Link
                      to={`/profile/${user?._id}`}
                      className="dropdown-item"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <User size={16} color="var(--ink-muted)" />
                      <span>Public Profile</span>
                    </Link>

                    <Link
                      to="/settings"
                      className="dropdown-item"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <Settings size={16} color="var(--ink-muted)" />
                      <span>Account Settings</span>
                    </Link>

                    <div className="dropdown-divider" />

                    <button
                      onClick={handleLogout}
                      className="dropdown-item"
                      style={{ color: '#f87171' }}
                    >
                      <LogOut size={16} color="#f87171" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
