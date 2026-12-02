const borrowingRepository = require('../repositories/borrowing.repository');
const equipmentRepository = require('../repositories/equipment.repository');
const { executeWithTransaction } = require('../utils/transactionRunner');
const AppError = require('../utils/appError');

class BorrowingService {
  /**
   * Lấy danh sách phiếu mượn (kèm lọc trạng thái, tìm kiếm, phân trang)
   */
  async getBorrowings(filters = {}) {
    return borrowingRepository.findAll(filters);
  }

  /**
   * Xem chi tiết phiếu mượn
   */
  async getBorrowingById(id) {
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      throw new AppError('ID phiếu mượn không hợp lệ.', 400, 'INVALID_ID');
    }

    const borrowing = await borrowingRepository.findById(numId);
    if (!borrowing) {
      throw new AppError('Phiếu mượn không tồn tại.', 404, 'NOT_FOUND');
    }

    return borrowing;
  }

  /**
   * Tạo phiếu mượn mới (1 thiết bị)
   * Ràng buộc:
   * - Ngày mượn là ngày hiện tại
   * - Hạn mượn tối đa 14 ngày
   * - Số lượng không vượt quá số lượng còn khả dụng
   */
  async createBorrowing(data) {
    const today = new Date();
    const borrowedAtStr = today.toISOString().slice(0, 10); // YYYY-MM-DD

    // 1. Kiểm tra hạn mượn
    const borrowedDate = new Date(borrowedAtStr);
    const dueDate = new Date(data.due_date);

    if (isNaN(dueDate.getTime())) {
      throw new AppError('Hạn trả không đúng định dạng ngày tháng hợp lệ.', 400, 'INVALID_DATE');
    }

    const diffTime = dueDate.getTime() - borrowedDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      throw new AppError('Hạn trả không được trước ngày mượn.', 400, 'INVALID_DUE_DATE');
    }

    if (diffDays > 14) {
      throw new AppError('Thời hạn mượn tối đa không được vượt quá 14 ngày kể từ ngày mượn.', 400, 'EXCEEDED_MAX_BORROW_DAYS');
    }

    // 2. Kiểm tra tồn kho khả dụng và tạo phiếu trong Transaction
    return executeWithTransaction(async (conn) => {
      // Khóa thiết bị để chống xung đột đồng thời (Race condition)
      const equipment = await equipmentRepository.findByIdForUpdate(data.equipment_id, conn);
      if (!equipment) {
        throw new AppError('Thiết bị được chọn không tồn tại.', 404, 'EQUIPMENT_NOT_FOUND');
      }

      if (equipment.availableQuantity < data.quantity) {
        throw new AppError(
          `Số lượng mượn (${data.quantity}) vượt quá số lượng thiết bị còn có thể cho mượn (${equipment.availableQuantity}).`,
          400,
          'INSUFFICIENT_QUANTITY'
        );
      }

      const newBorrowing = await borrowingRepository.create(
        {
          equipment_id: data.equipment_id,
          borrower_name: data.borrower_name,
          quantity: data.quantity,
          borrowed_at: borrowedAtStr,
          due_date: data.due_date,
          note: data.note,
        },
        conn
      );

      return newBorrowing;
    });
  }

  /**
   * Trả thiết bị: Cập nhật returned_at = ngày hiện tại
   */
  async returnBorrowing(id) {
    const numId = Number(id);
    const borrowing = await this.getBorrowingById(numId);

    if (borrowing.returnedAt !== null) {
      throw new AppError('Phiếu mượn này đã được hoàn trả trước đó.', 400, 'ALREADY_RETURNED');
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    await borrowingRepository.markAsReturned(numId, todayStr);

    return this.getBorrowingById(numId);
  }
}

module.exports = new BorrowingService();
