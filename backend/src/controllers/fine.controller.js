const fineService = require('../services/fine.service');
const { success, paginate } = require('../utils/apiResponse');

class FineController {
  /**
   * Lấy danh sách tiền phạt
   */
  async getFines(req, res, next) {
    try {
      const result = await fineService.getFines(req.query);
      return paginate(
        res,
        result.fines,
        result.page,
        result.limit,
        result.total,
        'Lấy danh sách tiền phạt thành công'
      );
    } catch (err) {
      next(err);
    }
  }

  /**
   * Thống kê tổng quan tiền phạt
   */
  async getSummary(req, res, next) {
    try {
      const summary = await fineService.getSummary();
      return success(res, summary, 'Lấy thống kê tiền phạt thành công');
    } catch (err) {
      next(err);
    }
  }

  /**
   * Thu tiền phạt
   */
  async payFine(req, res, next) {
    try {
      const result = await fineService.payFine(req.params.id, req.body);
      return success(res, result, 'Xác nhận thu tiền phạt thành công');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new FineController();
