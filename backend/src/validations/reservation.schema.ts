import { z } from "zod";

export const createTableSchema = z.object({
  tableNumber: z.coerce.number().int().positive("Table number must be positive").max(999),
  capacity: z.coerce.number().int().min(1).max(24),
  status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED"]).optional().default("AVAILABLE"),
});

export const updateTableSchema = z.object({
  tableNumber: z.coerce.number().int().positive().max(999).optional(),
  capacity: z.coerce.number().int().min(1).max(24).optional(),
  status: z.enum(["AVAILABLE", "OCCUPIED", "RESERVED"]).optional(),
});

export const createReservationSchema = z.object({
  tableId: z.string().min(1, "Please select a table"),
  customerName: z.string().trim().min(2, "Customer name is required").max(100),
  customerPhone: z.string().trim().min(8, "Valid phone number is required").max(20),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  startTime: z.string().min(1, "Start time is required"),
  durationMinutes: z.coerce.number().int().min(30).max(240).optional().default(90),
  guestCount: z.coerce.number().int().min(1).max(24),
  notes: z.string().trim().max(300).optional().nullable(),
});

export const updateReservationSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
  notes: z.string().trim().max(300).optional().nullable(),
});
