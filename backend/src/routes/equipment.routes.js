const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipment.controller');
const validate = require('../middleware/validate.middleware');
const {
  equipmentQuerySchema,
  createEquipmentSchema,
  updateEquipmentSchema,
} = require('../validators/equipment.validator');

// 1. Danh sách thiết bị (có tìm kiếm, lọc loại, phân trang)
router.get('/', validate(equipmentQuerySchema, 'query'), equipmentController.getEquipments);

// 2. Chi tiết thiết bị
router.get('/:id', equipmentController.getEquipmentById);

// 3. Thêm thiết bị mới
router.post('/', validate(createEquipmentSchema, 'body'), equipmentController.createEquipment);

// 4. Sửa thông tin thiết bị (kể cả tổng số lượng)
router.put('/:id', validate(updateEquipmentSchema, 'body'), equipmentController.updateEquipment);

// 5. Xóa thiết bị
router.delete('/:id', equipmentController.deleteEquipment);

module.exports = router;
