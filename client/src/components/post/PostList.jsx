import React from 'react';
import PostCard from './PostCard';
import LoadingSpinner from '../common/LoadingSpinner';
import { BookOpen } from 'lucide-react';

const PostList = ({
  posts = [],
  isLoading = false,
  emptyTitle = 'No articles found',
  emptyMessage = 'There are no published articles matching this criteria yet.',
  showStatus = false,
}) => {
  if (isLoading) {
    return <LoadingSpinner label="Fetching engineering posts..." />;
  }

  if (!posts || posts.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '4rem 1.5rem',
          backgroundColor: 'var(--surface-1)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-subtle)',
          margin: '2rem 0',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: 'var(--surface-2)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 1rem',
            color: 'var(--ink-muted)',
          }}
        >
          <BookOpen size={22} />
        </div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink-heading)', marginBottom: '0.4rem' }}>
          {emptyTitle}
        </h3>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', maxWidth: '440px', margin: '0 auto' }}>
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="feed-grid">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} showStatus={showStatus} />
      ))}
    </div>
  );
};

export default PostList;
