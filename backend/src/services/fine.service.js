const fineRepository = require('../repositories/fine.repository');
const AppError = require('../utils/appError');

class FineService {
  /**
   * Lấy danh sách tiền phạt kèm phân trang và lọc
   */
  async getFines(filters) {
    // Luôn tự động đồng bộ các phiếu quá hạn mới nhất trước khi trả về
    await fineRepository.syncOverdueFines();
    return fineRepository.findAll(filters);
  }

  /**
   * Lấy số liệu thống kê tổng tiền phạt
   */
  async getSummary() {
    await fineRepository.syncOverdueFines();
    return fineRepository.getSummary();
  }

  /**
   * Thu tiền phạt cho một phiếu
   */
  async payFine(id, paymentData) {
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      throw new AppError('ID phiếu phạt không hợp lệ.', 400, 'INVALID_ID');
    }

    const fine = await fineRepository.findById(numId);
    if (!fine) {
      throw new AppError('Phiếu phạt không tồn tại trong hệ thống.', 404, 'NOT_FOUND');
    }

    if (fine.status === 'PAID') {
      throw new AppError('Phiếu phạt này đã được thanh toán trước đó, không thể thu tiền lần 2.', 400, 'ALREADY_PAID');
    }

    if (fine.fine_amount <= 0) {
      throw new AppError('Phiếu phạt này không có số tiền cần nộp.', 400, 'NO_FINE_DUE');
    }

    const updated = await fineRepository.payFine(numId, paymentData);
    if (!updated) {
      throw new AppError('Không thể cập nhật thu tiền phạt. Vui lòng thử lại.', 500, 'PAYMENT_FAILED');
    }

    return updated;
  }
}

module.exports = new FineService();
