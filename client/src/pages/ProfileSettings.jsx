import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { User, Image, AlignLeft, Save, CheckCircle, AlertCircle } from 'lucide-react';

const ProfileSettings = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatarUrl || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage('Display name cannot be empty.');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    setIsSaving(true);

    const result = await updateProfile({
      name: name.trim(),
      bio: bio.trim(),
      avatarUrl: avatarUrl.trim(),
    });

    setIsSaving(false);

    if (result?.success) {
      setSuccessMessage('Profile settings saved successfully.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage(result?.error || 'Failed to update profile settings.');
    }
  };

  const previewAvatar =
    avatarUrl ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'Dev')}&backgroundColor=0f172a`;

  return (
    <div className="main-content" style={{ maxWidth: '680px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--ink-heading)', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
          Account Settings
        </h1>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
          Update your public profile, bio, and author avatar.
        </p>
      </div>

      {successMessage && (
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
          <span>{successMessage}</span>
        </div>
      )}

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

      <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--surface-1)' }}>
        <form onSubmit={handleSubmit}>
          {/* Avatar Preview Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              marginBottom: '2rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border-subtle)',
            }}
          >
            <img
              src={previewAvatar}
              alt="Avatar Preview"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid var(--border-medium)',
              }}
              onError={(e) => {
                e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=Dev&backgroundColor=0f172a`;
              }}
            />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--ink-heading)', fontSize: '0.95rem' }}>
                Profile Avatar
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                Provide an image URL or let Hashnode generate an initials avatar.
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="settings-name">
              Display Name
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                color="var(--ink-muted)"
                style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="settings-name"
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.4rem' }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                required
              />
            </div>
          </div>

          {/* Email (read-only) */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="text"
              className="form-input"
              value={user?.email || ''}
              disabled
              style={{ opacity: 0.6, cursor: 'not-allowed', backgroundColor: 'var(--surface-2)' }}
            />
            <span className="form-help">Email cannot be changed after registration.</span>
          </div>

          {/* Avatar URL */}
          <div className="form-group">
            <label className="form-label" htmlFor="settings-avatar">
              Avatar Image URL
            </label>
            <div style={{ position: 'relative' }}>
              <Image
                size={16}
                color="var(--ink-muted)"
                style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="settings-avatar"
                type="url"
                className="form-input"
                style={{ paddingLeft: '2.4rem' }}
                placeholder="https://images.unsplash.com/photo-..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>
          </div>

          {/* Bio */}
          <div className="form-group">
            <label className="form-label" htmlFor="settings-bio">
              Short Bio (Max 200 characters)
            </label>
            <textarea
              id="settings-bio"
              className="form-textarea"
              rows={4}
              placeholder="Staff Software Engineer building distributed systems..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={200}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.75rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}>
              {bio.length} / 200
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={isSaving}
          >
            <Save size={15} />
            <span>{isSaving ? 'Saving changes...' : 'Save Settings'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
