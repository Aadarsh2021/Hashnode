import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import MarkdownPreview from '../components/editor/MarkdownPreview';
import TagPill from '../components/post/TagPill';
import ReadingTime from '../components/post/ReadingTime';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Edit3, ArrowLeft, Calendar, User, Share2, Check } from 'lucide-react';

const PostDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchPost = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/posts/${slug}`);
      if (data.success) {
        setPost(data.post);
      }
    } catch (err) {
      console.error('[PostDetail] Fetch error:', err);
      setError(err.response?.data?.message || 'Article not found or could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Loading article and syntax parser..." size="lg" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="article-container">
        <ErrorMessage
          title="Article Unavailable"
          message={error || 'The requested article does not exist or has been removed.'}
          onRetry={fetchPost}
        />
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} />
            Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  const author = post.author || {};
  const isAuthor = user && author._id && user._id === author._id;
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(author.name || 'Author')}&backgroundColor=0f172a`;

  return (
    <article className="article-container">
      {/* Top back navigation and author actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2rem',
        }}
      >
        <Link to="/" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={15} />
          <span>Back to feed</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={handleShare}
            className="btn btn-secondary btn-sm"
            title="Copy link"
          >
            {copiedLink ? <Check size={14} color="#34d399" /> : <Share2 size={14} />}
            <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
          </button>

          {isAuthor && (
            <Link to={`/editor/${post._id}`} className="btn btn-primary btn-sm">
              <Edit3 size={14} />
              <span>Edit Article</span>
            </Link>
          )}
        </div>
      </div>

      {/* Draft Status Banner (visible if author is previewing their own draft) */}
      {post.status === 'draft' && (
        <div
          style={{
            backgroundColor: 'var(--warning-faint)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: '0.85rem', color: '#fcd34d', fontWeight: 600 }}>
            This article is currently an unpublished draft. Only you can view this preview.
          </span>
          <Link to={`/editor/${post._id}`} className="btn btn-secondary btn-sm">
            Publish now
          </Link>
        </div>
      )}

      {/* Article Header */}
      <header className="article-header">
        <h1 className="article-title">{post.title}</h1>

        <div className="article-author-bar">
          <div className="article-author-info">
            <Link to={`/profile/${author._id || ''}`}>
              <img
                src={author.avatarUrl || defaultAvatar}
                alt={author.name}
                className="article-author-avatar"
                onError={(e) => {
                  e.target.src = defaultAvatar;
                }}
              />
            </Link>
            <div>
              <Link to={`/profile/${author._id || ''}`} className="article-author-name">
                {author.name}
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Calendar size={12} />
                  {formattedDate}
                </span>
                <span>·</span>
                <ReadingTime minutes={post.readingTime || 1} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {post.tags && post.tags.map((tag) => (
              <TagPill key={tag._id || tag.slug || tag} tag={tag} />
            ))}
          </div>
        </div>
      </header>

      {/* Cover Image Hero */}
      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="article-cover-hero"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      )}

      {/* Markdown Rendered Content */}
      <div style={{ marginBottom: '4rem' }}>
        <MarkdownPreview content={post.content} />
      </div>

      {/* Author Bio Card */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '2.5rem',
          marginTop: '3rem',
          backgroundColor: 'var(--surface-1)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
          <img
            src={author.avatarUrl || defaultAvatar}
            alt={author.name}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid var(--border-subtle)',
            }}
            onError={(e) => {
              e.target.src = defaultAvatar;
            }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Written by
            </div>
            <Link
              to={`/profile/${author._id || ''}`}
              style={{
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--ink-heading)',
                display: 'inline-block',
                marginTop: '0.2rem',
                marginBottom: '0.4rem',
              }}
            >
              {author.name}
            </Link>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>
              {author.bio || 'Developer on Hashnode sharing architecture and code.'}
            </p>
            <Link to={`/profile/${author._id || ''}`} className="btn btn-secondary btn-sm">
              <User size={13} />
              View full profile & articles
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostDetail;
