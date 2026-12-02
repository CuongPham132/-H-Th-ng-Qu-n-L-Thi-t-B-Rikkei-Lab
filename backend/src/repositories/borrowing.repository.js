const { pool } = require('../config/database');

class BorrowingRepository {
  /**
   * Lấy danh sách phiếu mượn kèm thông tin thiết bị và trạng thái tính toán
   * Trạng thái xác định theo đề:
   * - Đang mượn (borrowing): returned_at IS NULL và chưa đến hạn (due_date >= CURRENT_DATE)
   * - Quá hạn (overdue): returned_at IS NULL và ngày hiện tại > due_date
   * - Đã trả (returned): returned_at IS NOT NULL
   */
  async findAll(filters = {}, conn = null) {
    const client = conn || pool;
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses = [];
    const params = [];

    // Lọc theo trạng thái tính toán
    if (filters.status) {
      if (filters.status === 'returned') {
        whereClauses.push('b.returned_at IS NOT NULL');
      } else if (filters.status === 'overdue') {
        whereClauses.push('b.returned_at IS NULL AND b.due_date < CURRENT_DATE()');
      } else if (filters.status === 'borrowing') {
        whereClauses.push('b.returned_at IS NULL AND b.due_date >= CURRENT_DATE()');
      }
    }

    // Tìm kiếm theo tên người mượn, tên thiết bị hoặc mã thiết bị
    if (filters.search && filters.search.trim()) {
      whereClauses.push('(b.borrower_name LIKE ? OR e.name LIKE ? OR e.code LIKE ?)');
      const pattern = `%${filters.search.trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Đếm tổng số
    const countSql = `
      SELECT COUNT(*) AS total 
      FROM borrowings b 
      JOIN equipments e ON b.equipment_id = e.id 
      ${whereSql}
    `;
    const [countRows] = await client.execute(countSql, params);
    const total = Number(countRows[0].total);

    // Lấy dữ liệu
    const dataSql = `
      SELECT 
        b.id,
        b.equipment_id,
        b.equipment_id AS equipmentId,
        b.borrower_name,
        b.borrower_name AS borrowerName,
        b.quantity,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowed_at,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowedAt,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS due_date,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS dueDate,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returned_at,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returnedAt,
        b.note,
        e.code AS equipment_code,
        e.code AS equipmentCode,
        e.name AS equipment_name,
        e.name AS equipmentName,
        e.category AS equipment_category,
        e.category AS equipmentCategory,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'returned'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'overdue'
          ELSE 'borrowing'
        END AS status,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'Đã trả'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'Quá hạn'
          ELSE 'Đang mượn'
        END AS statusLabel
      FROM borrowings b
      JOIN equipments e ON b.equipment_id = e.id
      ${whereSql}
      ORDER BY b.id DESC
      LIMIT ? OFFSET ?
    `;
    const [borrowings] = await client.query(dataSql, [...params, limit, offset]);

    return {
      borrowings,
      total,
      page,
      limit,
    };
  }

  /**
   * Lấy chi tiết phiếu mượn theo ID
   */
  async findById(id, conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT 
        b.id,
        b.equipment_id,
        b.equipment_id AS equipmentId,
        b.borrower_name,
        b.borrower_name AS borrowerName,
        b.quantity,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowed_at,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowedAt,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS due_date,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS dueDate,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returned_at,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returnedAt,
        b.note,
        e.code AS equipment_code,
        e.code AS equipmentCode,
        e.name AS equipment_name,
        e.name AS equipmentName,
        e.category AS equipment_category,
        e.category AS equipmentCategory,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'returned'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'overdue'
          ELSE 'borrowing'
        END AS status,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'Đã trả'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'Quá hạn'
          ELSE 'Đang mượn'
        END AS statusLabel
      FROM borrowings b
      JOIN equipments e ON b.equipment_id = e.id
      WHERE b.id = ?
      LIMIT 1
    `;
    const [rows] = await client.execute(sql, [id]);
    return rows[0] || null;
  }

  /**
   * Lấy danh sách phiếu mượn theo ID thiết bị
   */
  async findByEquipmentId(equipmentId, conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT 
        b.id,
        b.equipment_id,
        b.equipment_id AS equipmentId,
        b.borrower_name,
        b.borrower_name AS borrowerName,
        b.quantity,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowed_at,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowedAt,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS due_date,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS dueDate,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returned_at,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returnedAt,
        b.note,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'returned'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'overdue'
          ELSE 'borrowing'
        END AS status,
        CASE
          WHEN b.returned_at IS NOT NULL THEN 'Đã trả'
          WHEN b.returned_at IS NULL AND CURRENT_DATE() > b.due_date THEN 'Quá hạn'
          ELSE 'Đang mượn'
        END AS statusLabel
      FROM borrowings b
      WHERE b.equipment_id = ?
      ORDER BY b.id DESC
    `;
    const [rows] = await client.execute(sql, [equipmentId]);
    return rows;
  }

  /**
   * Tạo phiếu mượn mới
   */
  async create(data, conn = null) {
    const client = conn || pool;
    const sql = `
      INSERT INTO borrowings (equipment_id, borrower_name, quantity, borrowed_at, due_date, note)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.equipment_id,
      data.borrower_name.trim(),
      Number(data.quantity),
      data.borrowed_at,
      data.due_date,
      data.note ? data.note.trim() : null,
    ];
    const [result] = await client.execute(sql, values);
    return this.findById(result.insertId, client);
  }

  /**
   * Cập nhật ngày hoàn trả (returned_at)
   */
  async markAsReturned(id, returnDate, conn = null) {
    const client = conn || pool;
    const sql = `UPDATE borrowings SET returned_at = ? WHERE id = ?`;
    const [result] = await client.execute(sql, [returnDate, id]);
    return result.affectedRows > 0;
  }
}

module.exports = new BorrowingRepository();
