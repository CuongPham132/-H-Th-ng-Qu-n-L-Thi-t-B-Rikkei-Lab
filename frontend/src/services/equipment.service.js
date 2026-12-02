import api from './api.js';

export const equipmentService = {
  async getEquipments(params = {}) {
    const response = await api.get('/equipments', { params });
    return {
      equipments: response.data.data || [],
      pagination: response.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    };
  },

  async getEquipmentById(id) {
    const response = await api.get(`/equipments/${id}`);
    return response.data.data;
  },

  async createEquipment(data) {
    const response = await api.post('/equipments', data);
    return response.data.data;
  },

  async updateEquipment(id, data) {
    const response = await api.put(`/equipments/${id}`, data);
    return response.data.data;
  },

  async deleteEquipment(id) {
    const response = await api.delete(`/equipments/${id}`);
    return response.data;
  },
};

export default equipmentService;
