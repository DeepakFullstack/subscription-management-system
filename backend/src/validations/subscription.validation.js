const { z } = require("zod");

const checkoutSchema = z
  .object({
    planId: z.coerce.number().int().positive("Invalid plan ID"),
  })
  .strict();

module.exports = { checkoutSchema };
