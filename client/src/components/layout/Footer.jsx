import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Github, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--surface-1)',
        padding: '2.5rem 1.25rem',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--max-width-content)',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="brand-icon" style={{ width: '24px', height: '24px' }}>
              <Terminal size={14} />
            </div>
            <span style={{ fontWeight: 800, color: 'var(--ink-heading)', fontSize: '1.05rem' }}>
              Hashnode
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              — Developer-first publishing platform
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.85rem' }}>
            <Link to="/" style={{ color: 'var(--ink-muted)' }}>
              Feed
            </Link>
            <Link to="/tags" style={{ color: 'var(--ink-muted)' }}>
              Tags Directory
            </Link>
            <Link to="/dashboard" style={{ color: 'var(--ink-muted)' }}>
              Dashboard
            </Link>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            fontSize: '0.78rem',
            color: 'var(--ink-muted)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div>
            Built with pure MERN stack (MongoDB, Express, React, Node)
          </div>
          <div>
            <span>© {new Date().getFullYear()} Hashnode Clone</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
