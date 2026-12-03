const { z } = require('zod');
const { ORDER_STATUSES } = require('../domain/orderStatus');

const todayIso = () => new Date().toISOString().slice(0, 10);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be a date in YYYY-MM-DD format')
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }, 'Must be a real calendar date');

const createOrderSchema = z
  .object({
    productName: z.string().trim().min(1, 'Product name is required').max(200),
    quantity: z.number({ invalid_type_error: 'Quantity must be a number' })
      .int('Quantity must be a whole number')
      .positive('Quantity must be greater than 0')
      .max(1_000_000),
    dueDate: isoDate.refine((s) => s >= todayIso(), 'Due date cannot be in the past'),
  })
  .strict();

const updateStatusSchema = z
  .object({ status: z.enum(ORDER_STATUSES) })
  .strict();

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  status: z.enum(ORDER_STATUSES).optional(),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

module.exports = { createOrderSchema, updateStatusSchema, listQuerySchema, idParamSchema };
