import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import PostList from '../components/post/PostList';
import ErrorMessage from '../components/common/ErrorMessage';
import { Hash, ArrowLeft } from 'lucide-react';

const TagPage = () => {
  const { slug } = useParams();
  const [tag, setTag] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTagPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/tags/${slug}/posts`);
      if (data.success) {
        setTag(data.tag);
        setPosts(data.posts);
      }
    } catch (err) {
      console.error('[TagPage] Fetch error:', err);
      setError(err.response?.data?.message || `Failed to load posts for #${slug}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTagPosts();
  }, [slug]);

  return (
    <div className="main-content">
      {/* Top back navigation */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/tags" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={15} />
          <span>All topics</span>
        </Link>
      </div>

      {/* Tag Header */}
      <div
        style={{
          backgroundColor: 'var(--surface-1)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          marginBottom: '2.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--accent-faint)',
              border: '1px solid var(--accent-border)',
              display: 'grid',
              placeItems: 'center',
              color: '#93c5fd',
            }}
          >
            <Hash size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--ink-heading)', fontFamily: 'var(--font-mono)' }}>
              #{tag?.name || slug}
            </h1>
          </div>
        </div>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
          Showing all published articles discussing <strong>{tag?.name || slug}</strong> engineering topics and architecture.
        </p>
      </div>

      {/* Error state */}
      {error && <ErrorMessage title="Tag Feed Error" message={error} onRetry={fetchTagPosts} />}

      {/* Feed */}
      <PostList
        posts={posts}
        isLoading={isLoading}
        emptyTitle={`No articles tagged with #${slug}`}
        emptyMessage="Be the first engineer to write an article with this topic tag!"
      />
    </div>
  );
};

export default TagPage;
