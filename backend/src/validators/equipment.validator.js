const { z } = require('zod');

const EQUIPMENT_CATEGORIES = ['laptop', 'man_hinh', 'mach_dien_tu', 'phu_kien'];

// Query schema cho danh sách thiết bị
const equipmentQuerySchema = z.object({
  page: z.coerce.number().int().positive('Trang phải là số nguyên dương >= 1').default(1),
  limit: z.coerce.number().int().min(1).max(100, 'Giới hạn mỗi trang tối đa 100').default(10),
  search: z.string().trim().optional(),
  category: z.enum(EQUIPMENT_CATEGORIES, {
    errorMap: () => ({ message: 'Loại thiết bị không hợp lệ (laptop, man_hinh, mach_dien_tu, phu_kien)' }),
  }).optional().or(z.literal('')),
});

// Schema tạo mới thiết bị
const createEquipmentSchema = z.object({
  code: z
    .string({ required_error: 'Mã thiết bị là bắt buộc' })
    .trim()
    .min(1, 'Mã thiết bị không được để trống')
    .max(20, 'Mã thiết bị không được quá 20 ký tự'),
  name: z
    .string({ required_error: 'Tên thiết bị là bắt buộc' })
    .trim()
    .min(1, 'Tên thiết bị không được để trống')
    .max(150, 'Tên thiết bị không được quá 150 ký tự'),
  category: z.enum(EQUIPMENT_CATEGORIES, {
    errorMap: () => ({ message: 'Loại thiết bị phải là một trong: laptop, man_hinh, mach_dien_tu, phu_kien' }),
  }),
  total_quantity: z.coerce
    .number({ required_error: 'Tổng số lượng là bắt buộc' })
    .int('Tổng số lượng phải là số nguyên')
    .min(0, 'Tổng số lượng không được âm'),
});

// Schema cập nhật thiết bị (cho phép sửa cả total_quantity)
const updateEquipmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tên thiết bị không được để trống')
    .max(150, 'Tên thiết bị không được quá 150 ký tự')
    .optional(),
  category: z
    .enum(EQUIPMENT_CATEGORIES, {
      errorMap: () => ({ message: 'Loại thiết bị phải là một trong: laptop, man_hinh, mach_dien_tu, phu_kien' }),
    })
    .optional(),
  total_quantity: z.coerce
    .number()
    .int('Tổng số lượng phải là số nguyên')
    .min(0, 'Tổng số lượng không được âm')
    .optional(),
});

module.exports = {
  EQUIPMENT_CATEGORIES,
  equipmentQuerySchema,
  createEquipmentSchema,
  updateEquipmentSchema,
};
