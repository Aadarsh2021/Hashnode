import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import TagPill from './TagPill';
import ReadingTime from './ReadingTime';

const PostCard = ({ post, showStatus = false }) => {
  const [imageError, setImageError] = useState(false);

  if (!post) return null;

  const author = post.author || {};
  const formattedDate = new Date(post.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(author.name || 'Author')}&backgroundColor=0f172a`;

  return (
    <article className="card card-hover post-card">
      {post.coverImage && !imageError && (
        <Link to={`/post/${post.slug}`} className="post-card-cover-wrapper">
          <img
            src={post.coverImage}
            alt={post.title}
            className="post-card-cover"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        </Link>
      )}

      <div className="post-card-body">
        {/* Meta Bar */}
        <div className="post-card-meta">
          <Link to={`/profile/${author._id || ''}`}>
            <img
              src={author.avatarUrl || defaultAvatar}
              alt={author.name}
              className="post-card-avatar"
              onError={(e) => {
                e.target.src = defaultAvatar;
              }}
            />
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Link to={`/profile/${author._id || ''}`} className="post-card-author-name">
              {author.name || 'Anonymous Developer'}
            </Link>
            <span className="post-card-date">{formattedDate}</span>
          </div>

          {showStatus && (
            <span
              className={`badge ${post.status === 'published' ? 'badge-published' : 'badge-draft'}`}
              style={{ marginLeft: 'auto' }}
            >
              {post.status}
            </span>
          )}
        </div>

        {/* Title */}
        <Link to={`/post/${post.slug}`}>
          <h2 className="post-card-title">{post.title}</h2>
        </Link>

        {/* Excerpt */}
        {post.excerpt && <p className="post-card-excerpt">{post.excerpt}</p>}

        {/* Footer info: tags & reading time */}
        <div className="post-card-footer">
          <div className="post-card-tags">
            {post.tags && post.tags.slice(0, 3).map((tag) => (
              <TagPill key={tag._id || tag.slug || tag} tag={tag} />
            ))}
          </div>
          <ReadingTime minutes={post.readingTime || 1} />
        </div>
      </div>
    </article>
  );
};

export default PostCard;
