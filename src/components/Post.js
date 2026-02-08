import React, { useState, useEffect, useCallback} from 'react';
import { postsAPI } from '../services/api';

const Post = ({ post, onDelete, onUpdate }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [loadingCommentSubmit, setLoadingCommentSubmit] = useState(false);
  const [loadingLike, setLoadingLike] = useState(false);
  const [localPost, setLocalPost] = useState(post);
  
  // Get user ID safely - wrapped in useCallback
  const getUserId = useCallback(() => {
    return localStorage.getItem('userId') || localStorage.getItem('user_id');
  }, []);
  
  // Safely check if post is liked - wrapped in useCallback
  const checkIfLiked = useCallback(() => {
    const userId = getUserId();
    if (!userId || !localPost.likes) return false;
    
    return localPost.likes.some(like => {
      if (!like) return false;
      return like.toString() === userId;
    });
  }, [getUserId, localPost.likes]);

  const [isLiked, setIsLiked] = useState(() => checkIfLiked());

  // Update isLiked when localPost changes
  useEffect(() => {
    setIsLiked(checkIfLiked());
  }, [checkIfLiked]);

  const username = localStorage.getItem('username');
  const isOwner = localPost.username === username;

  const handleLike = async () => {
    if (loadingLike) return;
    
    setLoadingLike(true);
    try {
      const response = await postsAPI.likePost(localPost._id);
      
      // Get user ID
      const userId = getUserId();
      
      // Update local state immediately
      const updatedIsLiked = !isLiked;
      setIsLiked(updatedIsLiked);
      
      // Calculate new likes count from API response
      const newLikesCount = response.data.likesCount || 
        (updatedIsLiked ? localPost.likesCount + 1 : localPost.likesCount - 1);
      
      // Update likes array
      let updatedLikes = [...(localPost.likes || [])];
      if (updatedIsLiked && userId) {
        // Add user to likes
        if (!updatedLikes.includes(userId)) {
          updatedLikes.push(userId);
        }
      } else {
        // Remove user from likes
        updatedLikes = updatedLikes.filter(like => {
          if (!like) return true;
          return like.toString() !== userId;
        });
      }
      
      // Update local post state
      const updatedPost = {
        ...localPost,
        likesCount: newLikesCount,
        likes: updatedLikes
      };
      
      setLocalPost(updatedPost);
      
      // Notify parent component if needed
      if (onUpdate) {
        onUpdate(updatedPost);
      }
      
    } catch (error) {
      alert('Failed to like post: ' + error.message);
      // Revert the like state on error
      setIsLiked(!isLiked);
    } finally {
      setLoadingLike(false);
    }
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const response = await postsAPI.getComments(localPost._id);
      const commentsData = response.data?.comments || [];
      setComments(commentsData);
    } catch (error) {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleLoadComments = async () => {
    if (showComments) {
      setShowComments(false);
      return;
    }

    if (comments.length === 0) {
      await fetchComments();
    }
    setShowComments(true);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      alert('Please enter a comment');
      return;
    }

    setLoadingCommentSubmit(true);
    try {
      const response = await postsAPI.addComment(localPost._id, commentText);
      const newComment = response.data?.comment || response.data;
      
      setComments([...comments, newComment]);
      setCommentText('');
      
      // Update local post comments count
      const updatedPost = {
        ...localPost,
        commentsCount: localPost.commentsCount + 1
      };
      
      setLocalPost(updatedPost);
      
      if (onUpdate) {
        onUpdate(updatedPost);
      }
      
      alert('Comment added successfully!');
    } catch (error) {
      alert('Failed to add comment: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoadingCommentSubmit(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postsAPI.deletePost(localPost._id);
        if (onDelete) onDelete(localPost._id);
      } catch (error) {
        alert('Failed to delete post: ' + error.message);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get image URL - Handle Cloudinary URLs
  const getImageUrl = () => {
    if (!localPost.image) return null;
    
    if (localPost.image.startsWith('http')) {
      return localPost.image;
    }
    
    if (localPost.image.startsWith('data:image')) {
      return localPost.image;
    }
    
    return null;
  };

  const imageUrl = getImageUrl();

  return (
    <div style={styles.postCard}>
      <div style={styles.postHeader}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            {localPost.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={styles.username}>{localPost.username}</div>
            <div style={styles.timestamp}>{formatDate(localPost.createdAt)}</div>
          </div>
        </div>
        
        {isOwner && (
          <button onClick={handleDelete} style={styles.deleteButton}>
            Delete
          </button>
        )}
      </div>

      {localPost.text && (
        <div style={styles.postContent}>
          {localPost.text}
        </div>
      )}

      {imageUrl && (
        <div style={styles.postImage}>
          <img 
            src={imageUrl} 
            alt="Post" 
            style={styles.image}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/fallback-image.jpg';
            }}
          />
        </div>
      )}

      <div style={styles.postStats}>
        <div style={styles.stat}>
          {localPost.likesCount} like{localPost.likesCount !== 1 ? 's' : ''}
        </div>
        <div style={styles.stat}>
          {localPost.commentsCount} comment{localPost.commentsCount !== 1 ? 's' : ''}
        </div>
      </div>

      <div style={styles.postActions}>
        <button 
          onClick={handleLike}
          style={{
            ...styles.actionButton,
            color: isLiked ? '#1877f2' : '#666',
          }}
          disabled={loadingLike}
        >
          {loadingLike ? '...' : (isLiked ? '👍 Liked' : '👍 Like')}
        </button>
        
        <button 
          onClick={handleLoadComments}
          style={styles.actionButton}
          disabled={loadingComments}
        >
          {loadingComments ? 'Loading...' : '💬 Comment'}
        </button>
      </div>

      {showComments && (
        <div style={styles.commentsSection}>
          <h4 style={styles.commentsTitle}>Comments</h4>
          
          <form onSubmit={handleAddComment} style={styles.commentForm}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              style={styles.commentInput}
              rows="2"
              disabled={loadingCommentSubmit}
            />
            <button 
              type="submit" 
              style={styles.commentButton}
              disabled={loadingCommentSubmit || !commentText.trim()}
            >
              {loadingCommentSubmit ? 'Posting...' : 'Post Comment'}
            </button>
          </form>

          {comments.length === 0 ? (
            <div style={styles.noComments}>
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div style={styles.commentsList}>
              {comments.map(comment => (
                <div key={comment._id} style={styles.comment}>
                  <div style={styles.commentHeader}>
                    <div style={styles.commentUserInfo}>
                      <div style={styles.commentAvatar}>
                        {comment.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <strong style={styles.commentUser}>
                          {comment.username}
                        </strong>
                        <div style={styles.commentTime}>
                          {formatDate(comment.createdAt)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div style={styles.commentText}>
                    {comment.text}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  postCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '1rem',
    padding: '1.5rem',
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#1877f2',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.2rem',
  },
  username: {
    fontWeight: '600',
    fontSize: '1rem',
  },
  timestamp: {
    fontSize: '0.8rem',
    color: '#666',
    marginTop: '0.25rem',
  },
  deleteButton: {
    backgroundColor: '#ff4444',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  postContent: {
    fontSize: '1rem',
    lineHeight: '1.5',
    marginBottom: '1rem',
    color: '#333',
  },
  postImage: {
    marginBottom: '1rem',
  },
  image: {
    width: '100%',
    maxHeight: '400px',
    objectFit: 'contain',
    borderRadius: '4px',
  },
  postStats: {
    display: 'flex',
    gap: '1rem',
    padding: '0.75rem 0',
    borderTop: '1px solid #eee',
    borderBottom: '1px solid #eee',
    fontSize: '0.9rem',
    color: '#666',
  },
  stat: {
    cursor: 'pointer',
  },
  postActions: {
    display: 'flex',
    borderBottom: '1px solid #eee',
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    padding: '0.75rem',
    fontSize: '1rem',
    cursor: 'pointer',
    color: '#666',
    transition: 'background-color 0.3s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  commentsSection: {
    paddingTop: '1rem',
  },
  commentsTitle: {
    marginBottom: '1rem',
    color: '#333',
    fontSize: '1.1rem',
  },
  commentForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1.5rem',
  },
  commentInput: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  commentButton: {
    backgroundColor: '#1877f2',
    color: 'white',
    border: 'none',
    padding: '0.75rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    alignSelf: 'flex-end',
    minWidth: '120px',
  },
  noComments: {
    textAlign: 'center',
    padding: '2rem',
    color: '#666',
    backgroundColor: '#f9f9f9',
    borderRadius: '4px',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  comment: {
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    padding: '1rem',
  },
  commentHeader: {
    marginBottom: '0.5rem',
  },
  commentUserInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  commentAvatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#28a745',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  commentUser: {
    fontSize: '0.9rem',
  },
  commentTime: {
    fontSize: '0.75rem',
    color: '#666',
    marginTop: '0.125rem',
  },
  commentText: {
    fontSize: '0.9rem',
    color: '#333',
    lineHeight: '1.4',
  },
};

export default Post;