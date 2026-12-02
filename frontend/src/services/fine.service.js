import api from './api.js';

export const fineService = {
  async getFines(params = {}) {
    const response = await api.get('/fines', { params });
    return {
      fines: response.data.data || [],
      pagination: response.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    };
  },

  async getSummary() {
    const response = await api.get('/fines/summary');
    return response.data.data || {
      totalPaid: 0,
      totalUnpaid: 0,
      totalFineRecords: 0,
      unpaidCount: 0,
      paidCount: 0,
    };
  },

  async payFine(id, data = {}) {
    const response = await api.post(`/fines/${id}/pay`, data);
    return response.data.data;
  },
};

export default fineService;
