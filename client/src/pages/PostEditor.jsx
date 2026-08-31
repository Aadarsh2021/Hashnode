import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import MarkdownEditor from '../components/editor/MarkdownEditor';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import {
  ArrowLeft,
  Image,
  Tag,
  Save,
  Send,
  X,
  Plus,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

const PostEditor = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  // Post form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('draft');

  // Available tag suggestions
  const [availableTags, setAvailableTags] = useState([]);
  const [showCoverInput, setShowCoverInput] = useState(false);

  // Status flags
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Fetch tag suggestions
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const { data } = await api.get('/tags');
        if (data.success) {
          setAvailableTags(data.tags);
        }
      } catch (err) {
        console.warn('[Editor] Could not fetch tag catalog:', err);
      }
    };
    fetchTags();
  }, []);

  // If in edit mode, fetch post by ID
  useEffect(() => {
    if (!isEditMode) return;

    const fetchPostToEdit = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const { data } = await api.get('/posts/mine');
        if (data.success) {
          const target = data.posts.find((p) => p._id === id);
          if (!target) {
            setErrorMessage('Article not found or you do not have permission to edit it.');
            return;
          }

          setTitle(target.title || '');
          setContent(target.content || '');
          setCoverImage(target.coverImage || '');
          setExcerpt(target.excerpt || '');
          setStatus(target.status || 'draft');
          setTags(target.tags ? target.tags.map((t) => (typeof t === 'object' ? t.name : t)) : []);
          if (target.coverImage) setShowCoverInput(true);
        }
      } catch (err) {
        setErrorMessage(err.response?.data?.message || 'Failed to fetch article details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPostToEdit();
  }, [id, isEditMode]);

  // Tag helpers
  const handleAddTag = (rawTag) => {
    const cleanTag = rawTag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (cleanTag && !tags.includes(cleanTag) && tags.length < 5) {
      setTags([...tags, cleanTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  // Save handler (draft or published)
  const handleSave = async (targetStatus) => {
    if (!title.trim()) {
      setErrorMessage('Please enter an article title.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!content.trim()) {
      setErrorMessage('Please write some content in Markdown.');
      return;
    }

    setErrorMessage('');
    setIsSaving(true);

    const payload = {
      title: title.trim(),
      content,
      coverImage: coverImage.trim(),
      excerpt: excerpt.trim(),
      tags,
      status: targetStatus,
    };

    try {
      let savedSlug = '';
      if (isEditMode) {
        const { data } = await api.put(`/posts/${id}`, payload);
        savedSlug = data.post?.slug;
      } else {
        const { data } = await api.post('/posts', payload);
        savedSlug = data.post?.slug;
      }

      setSuccessToast(
        targetStatus === 'published'
          ? 'Article published successfully!'
          : 'Draft saved successfully.'
      );

      setTimeout(() => {
        if (targetStatus === 'published' && savedSlug) {
          navigate(`/post/${savedSlug}`);
        } else {
          navigate('/dashboard');
        }
      }, 700);
    } catch (err) {
      console.error('[Editor] Save error:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to save article. Check your connection.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Loading editor studio..." />
      </div>
    );
  }

  return (
    <div className="main-content" style={{ maxWidth: '1000px' }}>
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <Link to="/dashboard" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={15} />
          <span>Back to Dashboard</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => handleSave('draft')}
            disabled={isSaving}
          >
            <Save size={14} />
            <span>{isSaving ? 'Saving...' : 'Save as Draft'}</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleSave('published')}
            disabled={isSaving}
          >
            <Send size={14} />
            <span>{isSaving ? 'Publishing...' : isEditMode && status === 'published' ? 'Update Article' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {successToast && (
        <div
          style={{
            backgroundColor: 'var(--success-faint)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            color: '#34d399',
            fontSize: '0.88rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <CheckCircle size={16} />
          <span>{successToast}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div
          style={{
            backgroundColor: 'var(--danger-faint)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            color: '#f87171',
            fontSize: '0.88rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Title Input */}
      <div style={{ marginBottom: '1.25rem' }}>
        <input
          type="text"
          placeholder="Article Title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: '1px solid var(--border-subtle)',
            fontSize: 'clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem)',
            fontWeight: 800,
            color: 'var(--ink-heading)',
            outline: 'none',
            padding: '0.5rem 0',
            letterSpacing: '-0.02em',
          }}
        />
      </div>

      {/* Cover Image & Metadata Row */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginBottom: '1.5rem',
          backgroundColor: 'var(--surface-1)',
          padding: '1.25rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Cover Image URL input */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Image size={15} color="var(--accent-primary)" />
              <span>Cover Image URL (Optional)</span>
            </label>
            {coverImage && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                onClick={() => setCoverImage('')}
              >
                Remove cover
              </button>
            )}
          </div>
          <input
            type="url"
            className="form-input"
            placeholder="https://images.unsplash.com/photo-..."
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
          />
          {coverImage && (
            <div style={{ marginTop: '0.6rem', maxHeight: '140px', overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
              <img
                src={coverImage}
                alt="Cover Preview"
                style={{ width: '100%', height: '140px', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}
        </div>

        {/* Tags Selector */}
        <div>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
            <Tag size={15} color="var(--accent-primary)" />
            <span>Tags (Up to 5)</span>
          </label>

          {/* Active Tag Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
            {tags.map((t) => (
              <span
                key={t}
                className="tag-pill active"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <span>#{t}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    padding: 0,
                  }}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="form-input"
              style={{ flex: 1 }}
              placeholder="Add a tag (e.g. nodejs, react) and press Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
            />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleAddTag(tagInput)}
            >
              <Plus size={14} />
              Add
            </button>
          </div>

          {/* Quick suggestions from existing tags */}
          {availableTags.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>Suggestions:</span>
              {availableTags
                .filter((at) => !tags.includes(at.name))
                .slice(0, 6)
                .map((at) => (
                  <button
                    key={at._id}
                    type="button"
                    onClick={() => handleAddTag(at.name)}
                    style={{
                      background: 'transparent',
                      border: '1px dashed var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '1px 6px',
                      fontSize: '0.75rem',
                      color: 'var(--ink-muted)',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    +{at.name}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Markdown Studio */}
      <MarkdownEditor
        content={content}
        onChange={setContent}
        onSaveShortcut={() => handleSave(status)}
      />
    </div>
  );
};

export default PostEditor;
