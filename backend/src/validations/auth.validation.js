const { z } = require("zod");

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name must contain at least 3 characters")
      .max(150, "Name is too long"),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email")
      .max(191, "Email is too long")
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "At least one uppercase letter required")
      .regex(/[a-z]/, "At least one lowercase letter required")
      .regex(/[0-9]/, "At least one number required")
      .regex(/[^A-Za-z0-9]/, "At least one special character required"),

    confirmPassword: z.string(),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email")
      .transform((value) => value.toLowerCase()),

    password: z.string().min(1, "Password is required"),
  })
  .strict();

module.exports = { registerSchema, loginSchema };
