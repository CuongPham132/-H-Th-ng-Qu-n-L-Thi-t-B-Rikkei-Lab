const borrowingService = require('../services/borrowing.service');
const { success, paginate } = require('../utils/apiResponse');

class BorrowingController {
  async getBorrowings(req, res, next) {
    try {
      const result = await borrowingService.getBorrowings(req.query);
      return paginate(
        res,
        result.borrowings,
        {
          page: result.page,
          limit: result.limit,
          total: result.total,
        },
        'Lấy danh sách phiếu mượn thành công'
      );
    } catch (err) {
      next(err);
    }
  }

  async getBorrowingById(req, res, next) {
    try {
      const borrowing = await borrowingService.getBorrowingById(req.params.id);
      return success(res, borrowing, 'Lấy chi tiết phiếu mượn thành công');
    } catch (err) {
      next(err);
    }
  }

  async createBorrowing(req, res, next) {
    try {
      const newBorrowing = await borrowingService.createBorrowing(req.body);
      return success(res, newBorrowing, 'Tạo phiếu mượn thiết bị thành công', 201);
    } catch (err) {
      next(err);
    }
  }

  async returnBorrowing(req, res, next) {
    try {
      const updatedBorrowing = await borrowingService.returnBorrowing(req.params.id);
      return success(res, updatedBorrowing, 'Trả thiết bị thành công');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new BorrowingController();
