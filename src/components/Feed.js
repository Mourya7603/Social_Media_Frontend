import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Post from './Post';
import { postsAPI } from '../services/api';

const Feed = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      console.log('Fetching posts...');
      const response = await postsAPI.getFeed();
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      console.log('Response data type:', typeof response.data);
      
      // Check what structure we're getting
      if (response.data && response.data.posts) {
        // New structure: { success: true, count: X, posts: [...] }
        console.log('Found posts in response.data.posts:', response.data.posts);
        setPosts(response.data.posts);
      } else if (Array.isArray(response.data)) {
        // Old structure: direct array
        console.log('Found posts as direct array:', response.data);
        setPosts(response.data);
      } else {
        console.error('Unexpected response structure:', response.data);
        setError('Unexpected response format from server');
        setPosts([]);
      }
      
      setError('');
    } catch (err) {
      console.error('Error fetching posts:', err);
      console.error('Error response:', err.response);
      setError('Failed to load posts');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(post => post._id !== postId));
  };

  const handleUpdatePost = (updatedPost) => {
    setPosts(posts.map(post => 
      post._id === updatedPost._id ? updatedPost : post
    ));
  };

  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <div style={styles.container}>
      {!isAuthenticated ? (
        <div style={styles.welcomeMessage}>
          <h2>Welcome to SocialMedia</h2>
          <p>Please login or register to create posts and interact with others.</p>
          <div style={styles.authButtons}>
            <button 
              onClick={() => navigate('/login')}
              style={styles.authButton}
            >
              Login
            </button>
            <button 
              onClick={() => navigate('/register')}
              style={{...styles.authButton, backgroundColor: '#1877f2'}}
            >
              Register
            </button>
          </div>
        </div>
      ) : (
        <div style={styles.createPostButton}>
          <button 
            onClick={() => navigate('/create')}
            style={styles.createButton}
          >
            Create New Post
          </button>
        </div>
      )}

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={styles.loading}>
          Loading posts...
        </div>
      ) : !Array.isArray(posts) ? (
        <div style={styles.error}>
          Error: posts is not an array. Type: {typeof posts}
        </div>
      ) : posts.length === 0 ? (
        <div style={styles.emptyState}>
          <h3>No posts yet</h3>
          <p>Be the first to create a post!</p>
        </div>
      ) : (
        <div style={styles.feed}>
          {posts.map(post => (
            <Post
              key={post._id}
              post={post}
              onDelete={handleDeletePost}
              onUpdate={handleUpdatePost}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '1rem',
  },
  welcomeMessage: {
    textAlign: 'center',
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '1rem',
  },
  authButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    marginTop: '1.5rem',
  },
  authButton: {
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  createPostButton: {
    marginBottom: '1rem',
  },
  createButton: {
    backgroundColor: '#1877f2',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    width: '100%',
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#c62828',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    color: '#666',
  },
  emptyState: {
    textAlign: 'center',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  feed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
};

export default Feed;