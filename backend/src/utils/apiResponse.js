/**
 * Standardized API Response Helpers
 * Quy định đề:
 * - JSON dùng camelCase
 * - Lỗi trả về dạng { "error": { "code": "...", "message": "..." } }, thông báo tiếng Việt có dấu.
 */

/**
 * Trả về phản hồi thành công
 */
function success(res, data = null, message = 'Thành công', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Trả về phản hồi lỗi chuẩn theo đề bài
 */
function error(res, message = 'Đã có lỗi xảy ra.', statusCode = 500, code = 'ERROR', details = null) {
  const errPayload = {
    code: code || 'ERROR',
    message,
  };
  if (details) {
    errPayload.details = details;
  }
  return res.status(statusCode).json({
    error: errPayload,
  });
}

/**
 * Trả về dữ liệu phân trang
 */
function paginate(res, data, pagination, message = 'Thành công') {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      page: Number(pagination.page),
      limit: Number(pagination.limit),
      total: Number(pagination.total),
      totalPages: Math.ceil(Number(pagination.total) / Number(pagination.limit)) || 1,
    },
  });
}

module.exports = {
  success,
  error,
  paginate,
};
