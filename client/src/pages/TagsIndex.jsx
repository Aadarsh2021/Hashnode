import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Hash, Search } from 'lucide-react';

const TagsIndex = () => {
  const [tags, setTags] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTags = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/tags');
      if (data.success) {
        setTags(data.tags);
      }
    } catch (err) {
      console.error('[TagsIndex] Fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load tags directory.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const filteredTags = tags.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="main-content">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--ink-heading)', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
          Explore Topics & Tags
        </h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
          Discover curated articles grouped by technologies, paradigms, and engineering disciplines.
        </p>
      </div>

      {/* Filter search */}
      <div style={{ maxWidth: '380px', marginBottom: '2rem', position: 'relative' }}>
        <Search
          size={16}
          color="var(--ink-muted)"
          style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          className="form-input"
          placeholder="Filter tags by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '2.4rem' }}
        />
      </div>

      {/* Loading state */}
      {isLoading && <LoadingSpinner label="Fetching topics catalog..." />}

      {/* Error state */}
      {error && <ErrorMessage title="Tags Directory Error" message={error} onRetry={fetchTags} />}

      {/* Grid of tags */}
      {!isLoading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {filteredTags.map((tag) => (
            <Link
              key={tag._id}
              to={`/tag/${tag.slug}`}
              className="card card-hover"
              style={{
                padding: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--surface-2)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <Hash size={16} />
                </div>
                <div style={{ fontWeight: 700, color: 'var(--ink-heading)', fontFamily: 'var(--font-mono)' }}>
                  #{tag.name}
                </div>
              </div>

              <span
                className="badge"
                style={{
                  backgroundColor: 'var(--surface-2)',
                  color: 'var(--ink-muted)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {tag.postCount} {tag.postCount === 1 ? 'article' : 'articles'}
              </span>
            </Link>
          ))}

          {filteredTags.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)', padding: '3rem 0' }}>
              No topic tags match your search filter.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TagsIndex;
