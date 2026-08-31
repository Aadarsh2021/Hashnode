import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorMessage = ({ title = 'Failed to load', message, onRetry }) => {
  return (
    <div
      style={{
        backgroundColor: 'var(--danger-faint)',
        border: '1px solid rgba(239, 68, 68, 0.25)',
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem',
        margin: '1.5rem 0',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.85rem',
      }}
    >
      <AlertCircle size={20} color="#f87171" style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, color: '#fca5a5', fontSize: '0.92rem', marginBottom: '0.2rem' }}>
          {title}
        </div>
        {message && (
          <div style={{ color: '#fecaca', fontSize: '0.85rem', lineHeight: 1.5 }}>
            {message}
          </div>
        )}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="btn btn-secondary btn-sm"
          style={{ alignSelf: 'center', marginLeft: 'auto' }}
        >
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
