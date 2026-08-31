import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import PostList from '../components/post/PostList';
import TagPill from '../components/post/TagPill';
import ErrorMessage from '../components/common/ErrorMessage';
import { Hash, Sparkles, Filter, X } from 'lucide-react';

const Feed = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const tagFilter = searchParams.get('tag') || '';

  const [posts, setPosts] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFeed = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (tagFilter) params.tag = tagFilter;

      const [postsRes, tagsRes] = await Promise.all([
        api.get('/posts', { params }),
        api.get('/tags'),
      ]);

      if (postsRes.data.success) {
        setPosts(postsRes.data.posts);
      }
      if (tagsRes.data.success) {
        setPopularTags(tagsRes.data.tags.slice(0, 8));
      }
    } catch (err) {
      console.error('[Feed] Fetch error:', err);
      setError(err.response?.data?.message || 'Unable to load engineering feed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, [searchQuery, tagFilter]);

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="main-content">
      {/* Top Banner / Topic Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Sparkles size={18} color="var(--accent-primary)" />
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink-heading)', letterSpacing: '-0.02em' }}>
            Developer Articles
          </h1>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
            ({posts.length} {posts.length === 1 ? 'post' : 'posts'})
          </span>
        </div>

        {/* Popular Tags Quick Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginRight: '4px' }}>
            Popular:
          </span>
          {popularTags.map((tag) => (
            <TagPill
              key={tag._id}
              tag={tag}
              active={tagFilter === tag.slug}
            />
          ))}
          <Link
            to="/tags"
            style={{
              fontSize: '0.78rem',
              color: 'var(--ink-muted)',
              marginLeft: '6px',
              textDecoration: 'underline',
            }}
          >
            All tags &rarr;
          </Link>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(searchQuery || tagFilter) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            marginBottom: '1.5rem',
            padding: '0.65rem 1rem',
            backgroundColor: 'var(--surface-1)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <Filter size={15} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-heading)' }}>
            Active filters:
          </span>
          {searchQuery && (
            <span className="badge badge-published" style={{ textTransform: 'none' }}>
              Search: "{searchQuery}"
            </span>
          )}
          {tagFilter && (
            <span className="badge badge-published" style={{ textTransform: 'none' }}>
              Tag: #{tagFilter}
            </span>
          )}
          <button
            onClick={clearFilters}
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: 'auto', padding: '2px 8px', fontSize: '0.78rem' }}
          >
            <X size={13} />
            Clear all
          </button>
        </div>
      )}

      {/* Error state */}
      {error && <ErrorMessage title="Feed Connection Error" message={error} onRetry={fetchFeed} />}

      {/* Posts Feed Grid */}
      <PostList
        posts={posts}
        isLoading={isLoading}
        emptyTitle={searchQuery || tagFilter ? 'No matching articles' : 'No articles published yet'}
        emptyMessage={
          searchQuery || tagFilter
            ? 'Try searching with a different keyword or removing active tag filters.'
            : 'Be the first developer to write and publish an article on Hashnode!'
        }
      />
    </div>
  );
};

export default Feed;
