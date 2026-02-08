import axios from 'axios';

const API_URL = 'https://social-media-backend-opal.vercel.app/api';

// Create a custom axios instance for regular requests
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper function to decode JWT token
const decodeJWT = (token) => {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

// Auth API calls - UPDATED to store user ID
export const authAPI = {
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      
      // Store user data in localStorage
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        
        // Decode token to get user ID
        const decoded = decodeJWT(response.data.token);
        if (decoded && decoded.userId) {
          localStorage.setItem('userId', decoded.userId);
          console.log('Stored userId from token:', decoded.userId);
        }
        
        // Also store username if available
        if (response.data.user && response.data.user.username) {
          localStorage.setItem('username', response.data.user.username);
        }
      }
      
      return response;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },
  
  login: async (userData) => {
    try {
      const response = await api.post('/auth/login', userData);
      
      // Store user data in localStorage
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        
        // Decode token to get user ID
        const decoded = decodeJWT(response.data.token);
        if (decoded && decoded.userId) {
          localStorage.setItem('userId', decoded.userId);
          console.log('Stored userId from token:', decoded.userId);
        }
        
        // Also store username if available
        if (response.data.user && response.data.user.username) {
          localStorage.setItem('username', response.data.user.username);
        }
      }
      
      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
};

// Posts API calls
export const postsAPI = {
  // Create post with FormData
  createPost: (formData) => {
    const token = localStorage.getItem('token');
    
    console.log('Sending FormData:');
    for (let pair of formData.entries()) {
      console.log(pair[0] + ':', pair[1]);
    }
    
    return axios.post(`${API_URL}/posts`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
  },
  
  // Get all posts
  getFeed: () => api.get('/posts/feed'),
  
  // Like/unlike a post
  likePost: (postId) => api.post(`/posts/${postId}/like`),
  
  // Delete a post
  deletePost: (postId) => api.delete(`/posts/${postId}`),
  
  // Get single post
  getPost: (postId) => api.get(`/posts/${postId}`),
  
  // Get comments for a post
  getComments: (postId) => api.get(`/posts/${postId}/comments`),
  
  // Add comment to post
  addComment: (postId, text) => {
    console.log(`Adding comment: postId=${postId}, text=${text}`);
    return api.post(`/posts/${postId}/comments`, { text });
  }
};

export default api;