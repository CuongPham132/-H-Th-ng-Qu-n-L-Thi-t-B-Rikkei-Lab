const { error } = require('../utils/apiResponse');

/**
 * Middleware kiểm tra dữ liệu bằng Zod Schema.
 * Trả về lỗi dạng: { "error": { "code": "VALIDATION_ERROR", "message": "..." } }
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    if (schema && typeof schema.safeParse === 'function') {
      const result = schema.safeParse(req[source]);
      if (!result.success) {
        const firstIssue = result.error.issues[0];
        const message = firstIssue ? firstIssue.message : 'Dữ liệu không hợp lệ.';
        return error(res, message, 400, 'VALIDATION_ERROR', result.error.issues);
      }
      req[source] = result.data;
      return next();
    }

    // Fallback nếu truyền validator function
    if (typeof schema === 'function') {
      const result = schema(req[source] || {});
      if (!result.isValid) {
        const msg = Array.isArray(result.errors) ? result.errors[0] : 'Dữ liệu không hợp lệ.';
        return error(res, msg, 400, 'VALIDATION_ERROR', result.errors);
      }
      if (result.value !== undefined) {
        req[source] = result.value;
      }
      return next();
    }

    next();
  };
}

module.exports = validate;
