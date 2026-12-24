import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["ADMIN", "KITCHEN", "CASHIER", "CUSTOMER"]),
});
