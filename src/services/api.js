import axios from 'axios';

// Create axios instance with base URL
const API_BASE_URL = 'https://api.example.com/api'; // Replace with your actual API URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for adding auth token if needed
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for handling responses
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ============ USER API CALLS ============

// Get all users
export const getAllUsers = async (params = {}) => {
  try {
    return await apiClient.get('/users', { params });
  } catch (error) {
    throw error;
  }
};

// Get user by ID
export const getUserById = async (userId) => {
  try {
    return await apiClient.get(`/users/${userId}`);
  } catch (error) {
    throw error;
  }
};

// Create new user
export const createUser = async (userData) => {
  try {
    return await apiClient.post('/users', userData);
  } catch (error) {
    throw error;
  }
};

// Update user
export const updateUser = async (userId, userData) => {
  try {
    return await apiClient.put(`/users/${userId}`, userData);
  } catch (error) {
    throw error;
  }
};

// Delete user
export const deleteUser = async (userId) => {
  try {
    return await apiClient.delete(`/users/${userId}`);
  } catch (error) {
    throw error;
  }
};

// ============ AUTHENTICATION API CALLS ============

// Login user
export const loginUser = async (credentials) => {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    if (response.token) {
      localStorage.setItem('authToken', response.token);
    }
    return response;
  } catch (error) {
    throw error;
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    localStorage.removeItem('authToken');
    return await apiClient.post('/auth/logout');
  } catch (error) {
    throw error;
  }
};

// Register user
export const registerUser = async (userData) => {
  try {
    return await apiClient.post('/auth/register', userData);
  } catch (error) {
    throw error;
  }
};

// ============ SEARCH AND FILTER ============

// Search users by name or email
export const searchUsers = async (searchTerm) => {
  try {
    return await apiClient.get('/users/search', { params: { q: searchTerm } });
  } catch (error) {
    throw error;
  }
};

// Filter users by role
export const filterUsersByRole = async (role) => {
  try {
    return await apiClient.get('/users/filter', { params: { role } });
  } catch (error) {
    throw error;
  }
};

// ============ ADDITIONAL UTILITY FUNCTIONS ============

// Upload profile picture
export const uploadProfilePicture = async (userId, file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    return await apiClient.post(`/users/${userId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  } catch (error) {
    throw error;
  }
};

// Batch delete users
export const batchDeleteUsers = async (userIds) => {
  try {
    return await apiClient.post('/users/batch-delete', { ids: userIds });
  } catch (error) {
    throw error;
  }
};

// Get user activity logs
export const getUserActivityLogs = async (userId) => {
  try {
    return await apiClient.get(`/users/${userId}/activity-logs`);
  } catch (error) {
    throw error;
  }
};

// Export axios instance for custom use
export default apiClient;
