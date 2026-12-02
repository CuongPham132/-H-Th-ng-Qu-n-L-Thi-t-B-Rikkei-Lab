const { pool } = require('../config/database');
const { FINE_RATE_PER_DAY } = require('../constants/fine');

class FineRepository {
  /**
   * Tự động quét và đồng bộ các phiếu mượn quá hạn vào bảng fines
   * - Phiếu quá hạn chưa trả: trễ tính đến CURRENT_DATE()
   * - Phiếu quá hạn đã trả: trễ tính từ due_date đến returned_at
   */
  async syncOverdueFines(conn = null) {
    const client = conn || pool;
    const syncSql = `
      INSERT INTO fines (borrowing_id, days_overdue, fine_rate, fine_amount, status)
      SELECT 
        b.id AS borrowing_id,
        CASE
          WHEN b.returned_at IS NOT NULL THEN DATEDIFF(b.returned_at, b.due_date)
          ELSE DATEDIFF(CURRENT_DATE(), b.due_date)
        END AS days_overdue,
        ? AS fine_rate,
        (
          CASE
            WHEN b.returned_at IS NOT NULL THEN DATEDIFF(b.returned_at, b.due_date)
            ELSE DATEDIFF(CURRENT_DATE(), b.due_date)
          END * ? * b.quantity
        ) AS fine_amount,
        'UNPAID' AS status
      FROM borrowings b
      WHERE 
        (b.returned_at IS NULL AND CURRENT_DATE() > b.due_date)
        OR (b.returned_at IS NOT NULL AND b.returned_at > b.due_date)
      ON DUPLICATE KEY UPDATE
        days_overdue = IF(fines.status = 'UNPAID', VALUES(days_overdue), fines.days_overdue),
        fine_amount = IF(fines.status = 'UNPAID', VALUES(fine_amount), fines.fine_amount)
    `;
    await client.execute(syncSql, [FINE_RATE_PER_DAY, FINE_RATE_PER_DAY]);
  }

  /**
   * Lấy danh sách phiếu phạt kèm thông tin người mượn và thiết bị
   */
  async findAll(filters = {}, conn = null) {
    const client = conn || pool;
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses = [];
    const params = [];

    if (filters.status && filters.status.trim()) {
      whereClauses.push('f.status = ?');
      params.push(filters.status.trim());
    }

    if (filters.search && filters.search.trim()) {
      whereClauses.push('(b.borrower_name LIKE ? OR e.name LIKE ? OR e.code LIKE ?)');
      const pattern = `%${filters.search.trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const countSql = `
      SELECT COUNT(*) AS total
      FROM fines f
      JOIN borrowings b ON f.borrowing_id = b.id
      JOIN equipments e ON b.equipment_id = e.id
      ${whereSql}
    `;
    const [countRows] = await client.execute(countSql, params);
    const total = Number(countRows[0].total);

    const dataSql = `
      SELECT 
        f.id,
        f.borrowing_id,
        f.borrowing_id AS borrowingId,
        f.days_overdue,
        f.days_overdue AS daysOverdue,
        f.fine_rate,
        f.fine_rate AS fineRate,
        f.fine_amount,
        f.fine_amount AS fineAmount,
        f.paid_amount,
        f.paid_amount AS paidAmount,
        f.status,
        DATE_FORMAT(f.paid_at, '%Y-%m-%d %H:%i:%s') AS paid_at,
        DATE_FORMAT(f.paid_at, '%Y-%m-%d %H:%i:%s') AS paidAt,
        f.payment_method,
        f.payment_method AS paymentMethod,
        f.note,
        b.borrower_name,
        b.borrower_name AS borrowerName,
        b.quantity,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowed_at,
        DATE_FORMAT(b.borrowed_at, '%Y-%m-%d') AS borrowedAt,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS due_date,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS dueDate,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returned_at,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returnedAt,
        e.code AS equipment_code,
        e.code AS equipmentCode,
        e.name AS equipment_name,
        e.name AS equipmentName
      FROM fines f
      JOIN borrowings b ON f.borrowing_id = b.id
      JOIN equipments e ON b.equipment_id = e.id
      ${whereSql}
      ORDER BY 
        CASE WHEN f.status = 'UNPAID' THEN 0 ELSE 1 END ASC,
        f.fine_amount DESC,
        f.id DESC
      LIMIT ? OFFSET ?
    `;
    const [fines] = await client.query(dataSql, [...params, limit, offset]);

    return {
      fines,
      total,
      page,
      limit,
    };
  }

  /**
   * Lấy chi tiết một phiếu phạt
   */
  async findById(id, conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT 
        f.id,
        f.borrowing_id,
        f.borrowing_id AS borrowingId,
        f.days_overdue,
        f.days_overdue AS daysOverdue,
        f.fine_rate,
        f.fine_rate AS fineRate,
        f.fine_amount,
        f.fine_amount AS fineAmount,
        f.paid_amount,
        f.paid_amount AS paidAmount,
        f.status,
        DATE_FORMAT(f.paid_at, '%Y-%m-%d %H:%i:%s') AS paid_at,
        DATE_FORMAT(f.paid_at, '%Y-%m-%d %H:%i:%s') AS paidAt,
        f.payment_method,
        f.payment_method AS paymentMethod,
        f.note,
        b.borrower_name,
        b.borrower_name AS borrowerName,
        b.quantity,
        DATE_FORMAT(b.due_date, '%Y-%m-%d') AS due_date,
        DATE_FORMAT(b.returned_at, '%Y-%m-%d') AS returned_at,
        e.code AS equipment_code,
        e.name AS equipment_name
      FROM fines f
      JOIN borrowings b ON f.borrowing_id = b.id
      JOIN equipments e ON b.equipment_id = e.id
      WHERE f.id = ?
      LIMIT 1
    `;
    const [rows] = await client.execute(sql, [id]);
    return rows[0] || null;
  }

  /**
   * Thống kê tổng hợp tiền phạt: đã thu, đang nợ, số phiếu vi phạm
   */
  async getSummary(conn = null) {
    const client = conn || pool;
    const sql = `
      SELECT 
        IFNULL(SUM(CASE WHEN status = 'PAID' THEN paid_amount ELSE 0 END), 0) AS totalPaid,
        IFNULL(SUM(CASE WHEN status = 'UNPAID' THEN fine_amount ELSE 0 END), 0) AS totalUnpaid,
        COUNT(*) AS totalFineRecords,
        SUM(CASE WHEN status = 'UNPAID' THEN 1 ELSE 0 END) AS unpaidCount,
        SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) AS paidCount
      FROM fines
    `;
    const [rows] = await client.execute(sql);
    const summary = rows[0] || {};
    return {
      totalPaid: Number(summary.totalPaid) || 0,
      totalUnpaid: Number(summary.totalUnpaid) || 0,
      totalFineRecords: Number(summary.totalFineRecords) || 0,
      unpaidCount: Number(summary.unpaidCount) || 0,
      paidCount: Number(summary.paidCount) || 0,
    };
  }

  /**
   * Cập nhật thu tiền phạt
   */
  async payFine(id, data, conn = null) {
    const client = conn || pool;
    const sql = `
      UPDATE fines 
      SET 
        status = 'PAID',
        paid_amount = fine_amount,
        paid_at = NOW(),
        payment_method = ?,
        note = COALESCE(?, note)
      WHERE id = ? AND status = 'UNPAID'
    `;
    const values = [
      data.payment_method || 'CASH',
      data.note ? data.note.trim() : null,
      id,
    ];
    const [result] = await client.execute(sql, values);
    if (result.affectedRows === 0) {
      return null;
    }
    return this.findById(id, client);
  }
}

module.exports = new FineRepository();
