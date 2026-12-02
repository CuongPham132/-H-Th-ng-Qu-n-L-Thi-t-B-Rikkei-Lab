const { z } = require('zod');

// Query schema cho danh sách phiếu mượn
const borrowingQuerySchema = z.object({
  page: z.coerce.number().int().positive('Trang phải là số nguyên dương >= 1').default(1),
  limit: z.coerce.number().int().min(1).max(100, 'Giới hạn mỗi trang tối đa 100').default(10),
  search: z.string().trim().optional(),
  status: z
    .enum(['borrowing', 'overdue', 'returned'], {
      errorMap: () => ({ message: 'Trạng thái lọc phải là: borrowing, overdue hoặc returned' }),
    })
    .optional()
    .or(z.literal('')),
});

// Schema tạo mới phiếu mượn (1 thiết bị)
const createBorrowingSchema = z.object({
  equipment_id: z.coerce
    .number({ required_error: 'Vui lòng chọn thiết bị' })
    .int('ID thiết bị phải là số nguyên')
    .positive('ID thiết bị không hợp lệ'),
  borrower_name: z
    .string({ required_error: 'Tên người mượn là bắt buộc' })
    .trim()
    .min(1, 'Tên người mượn không được để trống')
    .max(120, 'Tên người mượn không được quá 120 ký tự'),
  quantity: z.coerce
    .number({ required_error: 'Số lượng mượn là bắt buộc' })
    .int('Số lượng phải là số nguyên')
    .positive('Số lượng mượn phải lớn hơn 0'),
  due_date: z
    .string({ required_error: 'Hạn trả là bắt buộc' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Định dạng hạn trả phải là YYYY-MM-DD'),
  note: z.string().max(255, 'Ghi chú không được quá 255 ký tự').optional().nullable(),
});

module.exports = {
  borrowingQuerySchema,
  createBorrowingSchema,
};
