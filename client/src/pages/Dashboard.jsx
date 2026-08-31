import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import Modal from '../components/common/Modal';
import TagPill from '../components/post/TagPill';
import {
  PenTool,
  Edit3,
  Trash2,
  Eye,
  FileText,
  CheckCircle2,
  Clock,
  Plus,
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'published' | 'draft'
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Deletion modal state
  const [postToDelete, setPostToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchMyPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/posts/mine');
      if (data.success) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error('[Dashboard] Fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load your articles.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const handleDeletePost = async () => {
    if (!postToDelete) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const { data } = await api.delete(`/posts/${postToDelete._id}`);
      if (data.success) {
        setPosts((prev) => prev.filter((p) => p._id !== postToDelete._id));
        setPostToDelete(null);
      }
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'Failed to delete article.');
    } finally {
      setIsDeleting(false);
    }
  };

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;

  const filteredPosts = posts.filter((p) => {
    if (activeTab === 'published') return p.status === 'published';
    if (activeTab === 'draft') return p.status === 'draft';
    return true;
  });

  return (
    <div className="main-content">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--ink-heading)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
            Author Dashboard
          </h1>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
            Manage your drafts, revisions, and published articles.
          </p>
        </div>

        <Link to="/editor/new" className="btn btn-primary">
          <Plus size={16} />
          <span>New Article</span>
        </Link>
      </div>

      {/* Metrics Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Total Articles</span>
            <FileText size={18} color="var(--ink-muted)" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--ink-heading)' }}>
            {posts.length}
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Published</span>
            <CheckCircle2 size={18} color="#34d399" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34d399' }}>
            {publishedCount}
          </div>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Drafts</span>
            <Clock size={18} color="#fbbf24" />
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fbbf24' }}>
            {draftCount}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-nav">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All ({posts.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'published' ? 'active' : ''}`}
          onClick={() => setActiveTab('published')}
        >
          Published ({publishedCount})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'draft' ? 'active' : ''}`}
          onClick={() => setActiveTab('draft')}
        >
          Drafts ({draftCount})
        </button>
      </div>

      {/* Error state */}
      {error && <ErrorMessage title="Dashboard Error" message={error} onRetry={fetchMyPosts} />}

      {/* Loading state */}
      {isLoading && <LoadingSpinner label="Loading your articles..." />}

      {/* Posts List */}
      {!isLoading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredPosts.map((post) => {
            const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={post._id}
                className="card"
                style={{
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                }}
              >
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
                    <span
                      className={`badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`}
                    >
                      {post.status}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      Created on {formattedDate}
                    </span>
                  </div>

                  <Link to={`/post/${post.slug}`}>
                    <h2
                      style={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        color: 'var(--ink-heading)',
                        marginBottom: '0.4rem',
                      }}
                    >
                      {post.title}
                    </h2>
                  </Link>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {post.tags && post.tags.map((tag) => (
                      <TagPill key={tag._id || tag.slug || tag} tag={tag} />
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Link
                    to={`/post/${post.slug}`}
                    className="btn btn-secondary btn-sm"
                    title="View preview"
                  >
                    <Eye size={14} />
                    <span>View</span>
                  </Link>
                  <Link
                    to={`/editor/${post._id}`}
                    className="btn btn-secondary btn-sm"
                    title="Edit content"
                  >
                    <Edit3 size={14} />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPostToDelete(post)}
                    className="btn btn-danger btn-sm"
                    title="Delete article"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredPosts.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                padding: '4rem 1.5rem',
                backgroundColor: 'var(--surface-1)',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--border-subtle)',
              }}
            >
              <PenTool size={32} color="var(--ink-muted)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink-heading)', marginBottom: '0.4rem' }}>
                No {activeTab !== 'all' ? activeTab : ''} articles found
              </h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Start drafting your ideas or publish your first article today.
              </p>
              <Link to="/editor/new" className="btn btn-primary btn-sm">
                <Plus size={14} />
                Create New Post
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Delete Modal */}
      <Modal
        isOpen={Boolean(postToDelete)}
        onClose={() => setPostToDelete(null)}
        title="Confirm Article Deletion"
      >
        <p style={{ color: 'var(--ink-body)', fontSize: '0.92rem', marginBottom: '1rem', lineHeight: 1.6 }}>
          Are you sure you want to permanently delete{' '}
          <strong style={{ color: 'var(--ink-heading)' }}>"{postToDelete?.title}"</strong>? This action is irreversible.
        </p>

        {deleteError && (
          <div style={{ color: '#f87171', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {deleteError}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPostToDelete(null)}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={handleDeletePost}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Permanently Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
