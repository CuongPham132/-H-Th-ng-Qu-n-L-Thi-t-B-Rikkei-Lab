import api from './api.js';

export const borrowingService = {
  async getBorrowings(params = {}) {
    const response = await api.get('/borrowings', { params });
    return {
      borrowings: response.data.data || [],
      pagination: response.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    };
  },

  async getBorrowingById(id) {
    const response = await api.get(`/borrowings/${id}`);
    return response.data.data;
  },

  async createBorrowing(data) {
    const response = await api.post('/borrowings', data);
    return response.data.data;
  },

  async returnBorrowing(id) {
    const response = await api.patch(`/borrowings/${id}/return`);
    return response.data.data;
  },
};

export default borrowingService;
