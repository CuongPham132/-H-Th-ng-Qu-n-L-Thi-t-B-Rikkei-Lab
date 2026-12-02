const { z } = require('zod');

const fineQuerySchema = z.object({
  status: z.enum(['UNPAID', 'PAID', '']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

const payFineSchema = z.object({
  payment_method: z.enum(['CASH', 'TRANSFER'], {
    errorMap: () => ({ message: 'Phương thức thanh toán phải là CASH (Tiền mặt) hoặc TRANSFER (Chuyển khoản).' }),
  }).default('CASH'),
  note: z.string().max(255, 'Ghi chú không được vượt quá 255 ký tự.').optional(),
});

module.exports = {
  fineQuerySchema,
  payFineSchema,
};
