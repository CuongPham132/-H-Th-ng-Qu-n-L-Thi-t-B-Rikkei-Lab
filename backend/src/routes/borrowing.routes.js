const express = require('express');
const router = express.Router();
const borrowingController = require('../controllers/borrowing.controller');
const validate = require('../middleware/validate.middleware');
const {
  borrowingQuerySchema,
  createBorrowingSchema,
} = require('../validators/borrowing.validator');

// 1. Danh sách phiếu mượn (kèm lọc trạng thái Đang mượn / Quá hạn / Đã trả, phân trang)
router.get('/', validate(borrowingQuerySchema, 'query'), borrowingController.getBorrowings);

// 2. Chi tiết phiếu mượn
router.get('/:id', borrowingController.getBorrowingById);

// 3. Tạo phiếu mượn thiết bị
router.post('/', validate(createBorrowingSchema, 'body'), borrowingController.createBorrowing);

// 4. Trả thiết bị (hỗ trợ cả PATCH và POST)
router.patch('/:id/return', borrowingController.returnBorrowing);
router.post('/:id/return', borrowingController.returnBorrowing);

module.exports = router;
