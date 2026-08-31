import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import PostList from '../components/post/PostList';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Calendar, BookOpen, Settings, ArrowLeft } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/users/${id}`);
      if (data.success) {
        setProfileUser(data.user);
        setPosts(data.posts);
      }
    } catch (err) {
      console.error('[Profile] Fetch error:', err);
      setError(err.response?.data?.message || 'Author profile could not be found.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  if (isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Loading author profile..." />
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="main-content">
        <ErrorMessage
          title="Author Profile Not Found"
          message={error || 'This developer account does not exist.'}
          onRetry={fetchProfile}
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

  const isOwnProfile = currentUser && currentUser._id === profileUser._id;
  const joinedDate = new Date(profileUser.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profileUser.name || 'Author')}&backgroundColor=0f172a`;

  return (
    <div className="main-content">
      {/* Profile Header Card */}
      <div
        className="card"
        style={{
          padding: '2.5rem 2rem',
          marginBottom: '3rem',
          backgroundColor: 'var(--surface-1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <img
              src={profileUser.avatarUrl || defaultAvatar}
              alt={profileUser.name}
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--border-subtle)',
              }}
              onError={(e) => {
                e.target.src = defaultAvatar;
              }}
            />

            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--ink-heading)', marginBottom: '0.35rem' }}>
                {profileUser.name}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Calendar size={13} />
                  Joined {joinedDate}
                </span>
                <span>·</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <BookOpen size={13} />
                  {profileUser.totalArticles || posts.length} published articles
                </span>
              </div>
            </div>
          </div>

          {isOwnProfile && (
            <Link to="/settings" className="btn btn-secondary btn-sm">
              <Settings size={14} />
              <span>Edit Profile</span>
            </Link>
          )}
        </div>

        {profileUser.bio && (
          <p
            style={{
              color: 'var(--ink-body)',
              fontSize: '0.95rem',
              lineHeight: 1.6,
              maxWidth: '680px',
              borderLeft: '3px solid var(--accent-primary)',
              paddingLeft: '1rem',
            }}
          >
            {profileUser.bio}
          </p>
        )}
      </div>

      {/* Published Articles List */}
      <div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink-heading)', marginBottom: '1.5rem' }}>
          Articles by {profileUser.name}
        </h2>

        <PostList
          posts={posts}
          isLoading={false}
          emptyTitle="No published articles"
          emptyMessage={`${profileUser.name} hasn't published any public articles yet.`}
        />
      </div>
    </div>
  );
};

export default Profile;
