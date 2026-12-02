const equipmentRepository = require('../repositories/equipment.repository');
const borrowingRepository = require('../repositories/borrowing.repository');
const AppError = require('../utils/appError');

class EquipmentService {
  /**
   * Lấy danh sách thiết bị có phân trang, tìm kiếm và lọc
   */
  async getEquipments(filters = {}) {
    return equipmentRepository.findAll(filters);
  }

  /**
   * Xem chi tiết thiết bị
   */
  async getEquipmentById(id) {
    const numId = Number(id);
    if (!Number.isInteger(numId) || numId <= 0) {
      throw new AppError('ID thiết bị không hợp lệ.', 400, 'INVALID_ID');
    }

    const equipment = await equipmentRepository.findById(numId);
    if (!equipment) {
      throw new AppError('Thiết bị không tồn tại trong hệ thống.', 404, 'NOT_FOUND');
    }

    const borrowings = await borrowingRepository.findByEquipmentId(numId);
    equipment.borrowings = borrowings;

    return equipment;
  }

  /**
   * Thêm thiết bị mới (Kiểm tra mã code duy nhất)
   */
  async createEquipment(data) {
    const existing = await equipmentRepository.findByCode(data.code);
    if (existing) {
      throw new AppError(`Mã thiết bị "${data.code}" đã tồn tại trên hệ thống.`, 409, 'DUPLICATE_CODE');
    }

    return equipmentRepository.create(data);
  }

  /**
   * Cập nhật thông tin thiết bị (Bao gồm tổng số lượng)
   */
  async updateEquipment(id, updateData) {
    const numId = Number(id);
    const existing = await this.getEquipmentById(numId);

    // Nếu sửa total_quantity, kiểm tra không được nhỏ hơn số lượng đang được mượn thực tế
    if (updateData.total_quantity !== undefined) {
      const { totalBorrowed } = await equipmentRepository.countUnreturnedBorrowings(numId);
      if (updateData.total_quantity < totalBorrowed) {
        throw new AppError(
          `Tổng số lượng mới (${updateData.total_quantity}) không được nhỏ hơn số lượng đang cho mượn (${totalBorrowed}).`,
          400,
          'INVALID_TOTAL_QUANTITY'
        );
      }
    }

    await equipmentRepository.update(numId, updateData);
    return this.getEquipmentById(numId);
  }

  /**
   * Xóa thiết bị
   */
  async deleteEquipment(id) {
    const numId = Number(id);
    await this.getEquipmentById(numId);

    // Kiểm tra xem thiết bị có phiếu mượn chưa trả không
    const { count, totalBorrowed } = await equipmentRepository.countUnreturnedBorrowings(numId);
    if (count > 0) {
      throw new AppError(
        `Không thể xóa thiết bị vì đang có ${count} phiếu mượn chưa hoàn trả (${totalBorrowed} thiết bị đang mượn).`,
        400,
        'CANNOT_DELETE_BORROWED_EQUIPMENT'
      );
    }

    try {
      await equipmentRepository.delete(numId);
      return { success: true, message: 'Đã xóa thiết bị thành công.' };
    } catch (err) {
      if (err.errno === 1451 || err.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new AppError(
          'Không thể xóa thiết bị do có lịch sử mượn trả đã ghi nhận trong hệ thống.',
          409,
          'FOREIGN_KEY_RESTRICT'
        );
      }
      throw err;
    }
  }
}

module.exports = new EquipmentService();
