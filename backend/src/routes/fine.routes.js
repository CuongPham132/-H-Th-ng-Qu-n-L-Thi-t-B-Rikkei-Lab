const express = require('express');
const router = express.Router();
const fineController = require('../controllers/fine.controller');
const validate = require('../middleware/validate.middleware');
const { fineQuerySchema, payFineSchema } = require('../validators/fine.validator');

// 1. Lấy thống kê tổng quan tiền phạt (đã thu, đang nợ)
router.get('/summary', fineController.getSummary);

// 2. Danh sách phiếu phạt (phân trang, lọc trạng thái UNPAID/PAID, tìm kiếm)
router.get('/', validate(fineQuerySchema, 'query'), fineController.getFines);

// 3. Xác nhận thu tiền phạt
router.post('/:id/pay', validate(payFineSchema, 'body'), fineController.payFine);

module.exports = router;
