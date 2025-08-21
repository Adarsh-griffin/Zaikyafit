// API Configuration utility
const getApiBaseUrl = () => {
  // Check if we're in development or production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  
  if (isDevelopment || isLocalhost) {
    // Development environment - use localhost
    return 'http://localhost:5000';
  } else {
    // Production environment - try to detect backend URL
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    
    // If deployed on the same domain, use relative path
    if (hostname.includes('fly.dev') || hostname.includes('netlify.app') || hostname.includes('vercel.app')) {
      // For cloud deployments, assume backend is on same domain with /api prefix
      return `${protocol}//${hostname}/api`;
    }
    
    // Fallback to environment variable or same origin
    return process.env.REACT_APP_API_URL || `${protocol}//${hostname}:5000`;
  }
};

export const API_BASE_URL = getApiBaseUrl();

// Helper function for making API requests with proper error handling
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    } else {
      return await response.text();
    }
  } catch (error) {
    console.error(`API request failed for ${url}:`, error);
    throw error;
  }
};

// Helper for authenticated requests
export const authenticatedRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  return apiRequest(endpoint, {
    ...options,
    headers: {
      ...options.headers,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
};

const apiUtils = { API_BASE_URL, apiRequest, authenticatedRequest };
export default apiUtils;
