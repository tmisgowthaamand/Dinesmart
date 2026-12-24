import { apiRequest } from "./api";
import { Category, MenuItem } from "@/types";

export const menuService = {
  getCategories() {
    return apiRequest<Category[]>("/categories");
  },

  createCategory(data: { name: string; description?: string; sortOrder?: number }) {
    return apiRequest<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateCategory(id: string, data: Partial<{ name: string; description: string; sortOrder: number }>) {
    return apiRequest<Category>(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteCategory(id: string) {
    return apiRequest<null>(`/categories/${id}`, { method: "DELETE" });
  },

  getMenuItems(params?: {
    categoryId?: string;
    isVeg?: boolean;
    availableOnly?: boolean;
    search?: string;
  }) {
    const sp = new URLSearchParams();
    if (params?.categoryId) sp.set("categoryId", params.categoryId);
    if (params?.isVeg !== undefined) sp.set("isVeg", String(params.isVeg));
    if (params?.availableOnly) sp.set("availableOnly", "true");
    if (params?.search) sp.set("search", params.search);
    const qs = sp.toString();
    return apiRequest<MenuItem[]>(`/menu${qs ? `?${qs}` : ""}`);
  },

  getMenuItem(id: string) {
    return apiRequest<MenuItem>(`/menu/${id}`);
  },

  createMenuItem(data: {
    categoryId: string;
    name: string;
    description: string;
    price: number;
    image: string;
    isVeg: boolean;
    isAvailable: boolean;
  }) {
    return apiRequest<MenuItem>("/menu", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateMenuItem(id: string, data: Partial<MenuItem>) {
    return apiRequest<MenuItem>(`/menu/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  deleteMenuItem(id: string) {
    return apiRequest<null>(`/menu/${id}`, { method: "DELETE" });
  },
};
