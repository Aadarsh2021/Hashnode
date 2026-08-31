import React from 'react';
import { Link } from 'react-router-dom';

const TagPill = ({ tag, active = false, count, onClick }) => {
  if (!tag) return null;

  const name = typeof tag === 'string' ? tag : tag.name;
  const slug = typeof tag === 'string' ? tag.toLowerCase() : tag.slug;

  const content = (
    <>
      <span>#{name}</span>
      {count !== undefined && (
        <span
          style={{
            fontSize: '0.7rem',
            opacity: 0.75,
            marginLeft: '2px',
          }}
        >
          ({count})
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => onClick(slug)}
        className={`tag-pill ${active ? 'active' : ''}`}
      >
        {content}
      </button>
    );
  }

  return (
    <Link to={`/tag/${slug}`} className={`tag-pill ${active ? 'active' : ''}`}>
      {content}
    </Link>
  );
};

export default TagPill;
