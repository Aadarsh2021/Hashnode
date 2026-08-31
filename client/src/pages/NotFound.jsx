import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--header-height) - 160px)',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem 1rem',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '440px' }}>
        <div
          style={{
            fontSize: '4.5rem',
            fontWeight: 800,
            fontFamily: 'var(--font-mono)',
            color: 'var(--accent-primary)',
            lineHeight: 1,
            marginBottom: '1rem',
          }}
        >
          404
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--ink-heading)', marginBottom: '0.5rem' }}>
          Page Not Found
        </h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem', marginBottom: '2rem' }}>
          The engineering article, route, or topic you're looking for doesn't exist or has been moved.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={15} />
            <span>Go to Feed</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
