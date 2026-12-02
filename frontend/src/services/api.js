import axios from 'axios';

const baseURL = import.meta.env?.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Standardized Axios Instance
 */
const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Response Interceptor: Format error message
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const errorData = error.response?.data?.error;
    if (errorData && errorData.message) {
      error.customMessage = errorData.message;
    } else if (error.response?.data?.message) {
      error.customMessage = error.response.data.message;
    } else {
      error.customMessage = 'Đã có lỗi xảy ra khi kết nối máy chủ.';
    }
    return Promise.reject(error);
  }
);

export default api;
