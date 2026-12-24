import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  description: z.string().trim().max(300).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createMenuItemSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(2, "Dish name is required").max(120),
  description: z.string().trim().min(5, "Description is required").max(500),
  price: z.coerce.number().positive("Price must be greater than 0").max(100000),
  image: z.string().trim().min(1, "Image URL is required"),
  isVeg: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();
