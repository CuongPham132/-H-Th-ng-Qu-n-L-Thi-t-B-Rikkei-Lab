const { error } = require('../utils/apiResponse');

/**
 * Centralized Express Error Handling Middleware.
 * Định dạng chuẩn theo đề: { "error": { "code": "...", "message": "..." } }
 */
function errorHandler(err, req, res, next) {
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);
  }

  // 1. Zod Validation Error
  if (err.name === 'ZodError') {
    const firstIssue = err.issues && err.issues[0];
    const message = firstIssue ? firstIssue.message : 'Dữ liệu đầu vào không hợp lệ.';
    return error(res, message, 400, 'VALIDATION_ERROR', err.issues);
  }

  // 2. MySQL Duplicate Key Error (1062)
  if (err.errno === 1062 || err.code === 'ER_DUP_ENTRY') {
    return error(res, 'Dữ liệu bị trùng lặp (ví dụ mã thiết bị đã tồn tại).', 409, 'DUPLICATE_ENTRY');
  }

  // 3. MySQL Foreign Key Restrict Error (1451)
  if (err.errno === 1451 || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return error(
      res,
      'Không thể xóa thiết bị vì đang có phiếu mượn tham chiếu đến.',
      409,
      'FOREIGN_KEY_RESTRICT'
    );
  }

  // 4. MySQL Foreign Key Invalid Reference (1452)
  if (err.errno === 1452 || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return error(res, 'Thiết bị được tham chiếu không tồn tại trong hệ thống.', 400, 'NOT_FOUND');
  }

  // 5. MySQL Check Constraint Violation (3819)
  if (err.errno === 3819 || err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return error(res, 'Dữ liệu vi phạm ràng buộc toàn vẹn của hệ thống.', 400, 'CHECK_CONSTRAINT_VIOLATED');
  }

  // 6. Custom Application Errors
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Lỗi máy chủ nội bộ.';
  const code = err.code || (statusCode === 404 ? 'NOT_FOUND' : statusCode === 400 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR');

  return error(res, message, statusCode, code, err.errors || null);
}

module.exports = errorHandler;
