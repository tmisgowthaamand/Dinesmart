import { z } from "zod";

export const createOrderSchema = z.object({
  orderType: z.enum(["DINE_IN", "TAKEAWAY", "QR_DINE_IN"]).default("DINE_IN"),
  tableId: z.string().optional().nullable(),
  qrToken: z.string().optional().nullable(),
  discountPercent: z.coerce.number().min(0).max(50).optional().default(0),
  notes: z.string().trim().max(500).optional().nullable(),
  paymentMethod: z.enum(["CASH", "CARD", "UPI"]).optional().nullable(),
  paymentReference: z.string().trim().max(100).optional().nullable(),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
        notes: z.string().trim().max(250).optional().nullable(),
      })
    )
    .min(1, "At least one item is required"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "SERVED",
    "COMPLETED",
    "CANCELLED",
  ]),
});

export const generateBillingSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  discountAmount: z.coerce.number().min(0).optional(),
  taxRate: z.coerce.number().min(0).max(30).optional(),
});

export const recordPaymentSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  amount: z.coerce.number().positive("Payment amount must be positive"),
  method: z.enum(["CASH", "CARD", "UPI"]),
  reference: z.string().trim().max(100).optional().nullable(),
});
