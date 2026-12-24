import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { menuService } from "@/services/menu.service";
import {
  createCategorySchema,
  createMenuItemSchema,
  updateCategorySchema,
  updateMenuItemSchema,
} from "@/validations/menu.schema";
import { requireRoles } from "@/middleware/role.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const menuController = {
  async listCategories() {
    try {
      const categories = await menuService.listCategories();
      return ok(categories, "Categories retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async createCategory(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN);
      const body = await req.json();
      const parsed = createCategorySchema.parse(body);
      const category = await menuService.createCategory(parsed);
      return created(category, "Category created successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async updateCategory(req: NextRequest, id: string) {
    try {
      await requireRoles(Role.ADMIN);
      const body = await req.json();
      const parsed = updateCategorySchema.parse(body);
      const category = await menuService.updateCategory(id, parsed);
      return ok(category, "Category updated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async deleteCategory(id: string) {
    try {
      await requireRoles(Role.ADMIN);
      await menuService.deleteCategory(id);
      return ok(null, "Category deleted successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async listMenuItems(req: NextRequest) {
    try {
      const sp = req.nextUrl.searchParams;
      const categoryId = sp.get("categoryId") || undefined;
      const vegParam = sp.get("isVeg");
      const availParam = sp.get("availableOnly");
      const search = sp.get("search") || undefined;

      const items = await menuService.listMenuItems({
        categoryId,
        isVeg: vegParam === "true" ? true : vegParam === "false" ? false : undefined,
        availableOnly: availParam === "true",
        search,
      });
      return ok(items, "Menu items retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async getMenuItem(id: string) {
    try {
      const item = await menuService.getMenuItem(id);
      return ok(item, "Menu item retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async createMenuItem(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN);
      const body = await req.json();
      const parsed = createMenuItemSchema.parse(body);
      const item = await menuService.createMenuItem(parsed);
      return created(item, "Menu item created successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async updateMenuItem(req: NextRequest, id: string) {
    try {
      await requireRoles(Role.ADMIN);
      const body = await req.json();
      const parsed = updateMenuItemSchema.parse(body);
      const item = await menuService.updateMenuItem(id, parsed);
      return ok(item, "Menu item updated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async deleteMenuItem(id: string) {
    try {
      await requireRoles(Role.ADMIN);
      await menuService.removeMenuItem(id);
      return ok(null, "Menu item removed successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
