const express = require('express');
const router = express.Router();
const equipmentRoutes = require('./equipment.routes');
const borrowingRoutes = require('./borrowing.routes');
const fineRoutes = require('./fine.routes');
const { success } = require('../utils/apiResponse');

// Base API info
router.get('/', (req, res) => {
  return success(
    res,
    {
      service: 'Rikkei Lab - Quản lý mượn trả thiết bị phòng thực hành (Phần 1 & 2 - Hướng A: Tiền phạt)',
      version: '1.1.0',
      status: 'Active',
      endpoints: {
        equipments: '/api/equipments',
        borrowings: '/api/borrowings',
        fines: '/api/fines',
        finesSummary: '/api/fines/summary',
      },
    },
    'Chào mừng đến với API Rikkei Lab'
  );
});

router.use('/equipments', equipmentRoutes);
router.use('/borrowings', borrowingRoutes);
router.use('/fines', fineRoutes);

module.exports = router;
