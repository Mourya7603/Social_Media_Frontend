import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';

const PostForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    text: '',
    image: null,
  });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTextChange = (e) => {
    setFormData({
      ...formData,
      text: e.target.value,
    });
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        image: file,
      });
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.text && !formData.image) {
      setError('Please add text or an image');
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      if (formData.text) formDataToSend.append('text', formData.text);
      if (formData.image) formDataToSend.append('image', formData.image);

      await postsAPI.createPost(formDataToSend);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create New Post</h2>
        
        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <textarea
              name="text"
              placeholder="What's on your mind?"
              value={formData.text}
              onChange={handleTextChange}
              style={styles.textarea}
              rows="4"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.fileLabel}>
              Upload Image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={styles.fileInput}
              />
            </label>
            
            {preview && (
              <div style={styles.previewContainer}>
                <img 
                  src={preview} 
                  alt="Preview" 
                  style={styles.previewImage}
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setFormData({...formData, image: null});
                  }}
                  style={styles.removeButton}
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div style={styles.buttonGroup}>
            <button 
              type="button" 
              onClick={() => navigate('/')}
              style={styles.cancelButton}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              style={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '600px',
    margin: '2rem auto',
    padding: '0 1rem',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '2rem',
  },
  title: {
    marginBottom: '1.5rem',
    color: '#1877f2',
    textAlign: 'center',
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#c62828',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  fileLabel: {
    display: 'inline-block',
    backgroundColor: '#f5f5f5',
    padding: '0.75rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    border: '1px dashed #ddd',
    textAlign: 'center',
    fontSize: '0.9rem',
  },
  fileInput: {
    display: 'none',
  },
  previewContainer: {
    marginTop: '1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: '300px',
    borderRadius: '4px',
    objectFit: 'contain',
  },
  removeButton: {
    backgroundColor: '#ff4444',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    marginTop: '1rem',
  },
  cancelButton: {
    backgroundColor: '#666',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#1877f2',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    flex: 1,
  },
};

export default PostForm;