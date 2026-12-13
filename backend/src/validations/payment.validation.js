const { z } = require("zod");

const createOrderSchema = z
  .object({
    subscriptionId: z.coerce.number().int().positive(),
  })
  .strict();

const verifyPaymentSchema = z
  .object({
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  })
  .strict();

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
};
