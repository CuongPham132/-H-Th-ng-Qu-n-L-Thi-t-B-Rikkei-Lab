const { pool } = require('../config/database');

class EquipmentRepository {
  /**
   * Lấy danh sách thiết bị kèm số lượng có thể cho mượn (available_quantity)
   * available_quantity = total_quantity - SUM(borrowings.quantity WHERE returned_at IS NULL)
   */
  async findAll(filters = {}, conn = null) {
    const client = conn || pool;
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses = [];
    const params = [];

    // Lọc theo loại thiết bị
    if (filters.category && filters.category.trim()) {
      whereClauses.push('e.category = ?');
      params.push(filters.category.trim());
    }

    // Tìm kiếm theo tên hoặc mã
    if (filters.search && filters.search.trim()) {
      whereClauses.push('(e.code LIKE ? OR e.name LIKE ?)');
      const pattern = `%${filters.search.trim()}%`;
      params.push(pattern, pattern);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Đếm tổng số
    const countSql = `SELECT COUNT(*) AS total FROM equipments e ${whereSql}`;
    const [countRows] = await client.execute(countSql, params);
    const total = Number(countRows[0].total);

    // Lấy dữ liệu kèm available_quantity tính toán động
    const dataSql = `
      SELECT 
        e.id, 
        e.code, 
        e.name, 
        e.category, 
        e.total_quantity,
        e.total_quantity AS totalQuantity,
        e.created_at,
        e.created_at AS createdAt,
        (e.total_quantity - IFNULL((
          SELECT SUM(b.quantity) 
          FROM borrowings b 
          WHERE b.equipment_id = e.id AND b.returned_at IS NULL
        ), 0)) AS available_quantity,
        (e.total_quantity - IFNULL((
          SELECT SUM(b.quantity) 
          FROM borrowings b 
          WHERE b.equipment_id = e.id AND b.returned_at IS NULL
        ), 0)) AS availableQuantity
      FROM equipments e
      ${whereSql}
      ORDER BY e.id ASC
      LIMIT ? OFFSET ?
    `;
    const [equipments] = await client.query(dataSql, [...params, limit, offset]);

    return {
      equipments,
      total,
      page,
      limit,
    };
  }

  /**
   * Lấy chi tiết thiết bị theo ID kèm availableQuantity
   */
  async findById(id, conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT 
        e.id, 
        e.code, 
        e.name, 
        e.category, 
        e.total_quantity,
        e.total_quantity AS totalQuantity,
        e.created_at,
        e.created_at AS createdAt,
        (e.total_quantity - IFNULL((
          SELECT SUM(b.quantity) 
          FROM borrowings b 
          WHERE b.equipment_id = e.id AND b.returned_at IS NULL
        ), 0)) AS available_quantity,
        (e.total_quantity - IFNULL((
          SELECT SUM(b.quantity) 
          FROM borrowings b 
          WHERE b.equipment_id = e.id AND b.returned_at IS NULL
        ), 0)) AS availableQuantity
      FROM equipments e
      WHERE e.id = ?
      LIMIT 1
    `;
    const [rows] = await client.execute(sql, [id]);
    return rows[0] || null;
  }

  /**
   * Khóa thiết bị trong Transaction để kiểm tra và cập nhật an toàn
   */
  async findByIdForUpdate(id, conn) {
    const sql = `
      SELECT 
        e.id, 
        e.code, 
        e.name, 
        e.category, 
        e.total_quantity AS totalQuantity,
        e.created_at AS createdAt,
        (e.total_quantity - IFNULL((
          SELECT SUM(b.quantity) 
          FROM borrowings b 
          WHERE b.equipment_id = e.id AND b.returned_at IS NULL
        ), 0)) AS availableQuantity
      FROM equipments e
      WHERE e.id = ?
      FOR UPDATE
    `;
    const [rows] = await conn.execute(sql, [id]);
    return rows[0] || null;
  }

  /**
   * Tìm thiết bị theo mã (code) để kiểm tra tính duy nhất
   */
  async findByCode(code, conn = null) {
    const client = conn || pool;
    const sql = `SELECT id, code, name FROM equipments WHERE code = ? LIMIT 1`;
    const [rows] = await client.execute(sql, [code.trim()]);
    return rows[0] || null;
  }

  /**
   * Thêm thiết bị mới
   */
  async create(data, conn = null) {
    const client = conn || pool;
    const sql = `
      INSERT INTO equipments (code, name, category, total_quantity)
      VALUES (?, ?, ?, ?)
    `;
    const values = [
      data.code.trim(),
      data.name.trim(),
      data.category,
      Number(data.total_quantity),
    ];
    const [result] = await client.execute(sql, values);
    return this.findById(result.insertId, client);
  }

  /**
   * Cập nhật thông tin thiết bị (kể cả total_quantity)
   */
  async update(id, updateData, conn = null) {
    const client = conn || pool;
    const fields = [];
    const values = [];

    if (updateData.name !== undefined) {
      fields.push('name = ?');
      values.push(updateData.name.trim());
    }
    if (updateData.category !== undefined) {
      fields.push('category = ?');
      values.push(updateData.category);
    }
    if (updateData.total_quantity !== undefined) {
      fields.push('total_quantity = ?');
      values.push(Number(updateData.total_quantity));
    }

    if (fields.length === 0) return false;

    values.push(id);
    const sql = `UPDATE equipments SET ${fields.join(', ')} WHERE id = ?`;
    const [result] = await client.execute(sql, values);
    return result.affectedRows > 0;
  }

  /**
   * Đếm số phiếu mượn chưa hoàn trả của thiết bị này
   */
  async countUnreturnedBorrowings(equipmentId, conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT COUNT(*) AS count, IFNULL(SUM(quantity), 0) AS totalBorrowed 
      FROM borrowings 
      WHERE equipment_id = ? AND returned_at IS NULL
    `;
    const [rows] = await client.execute(sql, [equipmentId]);
    return {
      count: Number(rows[0].count),
      totalBorrowed: Number(rows[0].totalBorrowed),
    };
  }

  /**
   * Xóa thiết bị khỏi hệ thống
   */
  async delete(id, conn = null) {
    const client = conn || pool;
    const sql = `DELETE FROM equipments WHERE id = ?`;
    const [result] = await client.execute(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new EquipmentRepository();
