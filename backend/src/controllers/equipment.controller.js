const equipmentService = require('../services/equipment.service');
const { success, paginate } = require('../utils/apiResponse');

class EquipmentController {
  async getEquipments(req, res, next) {
    try {
      const result = await equipmentService.getEquipments(req.query);
      return paginate(res, result.equipments, {
        page: result.page,
        limit: result.limit,
        total: result.total,
      }, 'Lấy danh sách thiết bị thành công');
    } catch (err) {
      next(err);
    }
  }

  async getEquipmentById(req, res, next) {
    try {
      const equipment = await equipmentService.getEquipmentById(req.params.id);
      return success(res, equipment, 'Lấy chi tiết thiết bị thành công');
    } catch (err) {
      next(err);
    }
  }

  async createEquipment(req, res, next) {
    try {
      const newEquipment = await equipmentService.createEquipment(req.body);
      return success(res, newEquipment, 'Thêm thiết bị mới thành công', 201);
    } catch (err) {
      next(err);
    }
  }

  async updateEquipment(req, res, next) {
    try {
      const updatedEquipment = await equipmentService.updateEquipment(req.params.id, req.body);
      return success(res, updatedEquipment, 'Cập nhật thiết bị thành công');
    } catch (err) {
      next(err);
    }
  }

  async deleteEquipment(req, res, next) {
    try {
      const result = await equipmentService.deleteEquipment(req.params.id);
      return success(res, result, 'Xóa thiết bị thành công');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new EquipmentController();
