import { menuRepository, MenuFilterParams } from "@/repositories/menu.repository";
import { ConflictError, NotFoundError } from "@/utils/errors";
import { prisma } from "@/lib/prisma";

export const menuService = {
  listCategories() {
    return menuRepository.findCategories();
  },

  async createCategory(data: { name: string; description?: string; sortOrder?: number }) {
    const existing = await prisma.category.findUnique({ where: { name: data.name } });
    if (existing) {
      throw new ConflictError("Category with this name already exists");
    }
    return menuRepository.createCategory(data);
  },

  async updateCategory(id: string, data: { name?: string; description?: string; sortOrder?: number }) {
    const cat = await menuRepository.findCategoryById(id);
    if (!cat) throw new NotFoundError("Category not found");
    return menuRepository.updateCategory(id, data);
  },

  async deleteCategory(id: string) {
    const cat = await menuRepository.findCategoryById(id);
    if (!cat) throw new NotFoundError("Category not found");
    const itemCount = await prisma.menuItem.count({ where: { categoryId: id, isDeleted: false } });
    if (itemCount > 0) {
      throw new ConflictError("Cannot delete category with active menu items");
    }
    return menuRepository.deleteCategory(id);
  },

  listMenuItems(filters: MenuFilterParams) {
    return menuRepository.findMenuItems(filters);
  },

  async getMenuItem(id: string) {
    const item = await menuRepository.findMenuItemById(id);
    if (!item) throw new NotFoundError("Menu item not found");
    return item;
  },

  async createMenuItem(data: {
    categoryId: string;
    name: string;
    description: string;
    price: number;
    image: string;
    isVeg: boolean;
    isAvailable: boolean;
  }) {
    const cat = await menuRepository.findCategoryById(data.categoryId);
    if (!cat) throw new NotFoundError("Selected category not found");
    return menuRepository.createMenuItem(data);
  },

  async updateMenuItem(
    id: string,
    data: Partial<{
      categoryId: string;
      name: string;
      description: string;
      price: number;
      image: string;
      isVeg: boolean;
      isAvailable: boolean;
    }>
  ) {
    const item = await menuRepository.findMenuItemById(id);
    if (!item) throw new NotFoundError("Menu item not found");
    if (data.categoryId) {
      const cat = await menuRepository.findCategoryById(data.categoryId);
      if (!cat) throw new NotFoundError("Selected category not found");
    }
    return menuRepository.updateMenuItem(id, data);
  },

  async removeMenuItem(id: string) {
    const item = await menuRepository.findMenuItemById(id);
    if (!item) throw new NotFoundError("Menu item not found");

    const orderRefs = await menuRepository.countOrderReferences(id);
    if (orderRefs > 0) {
      // Soft delete when historical order records exist
      return menuRepository.softDeleteMenuItem(id);
    }
    return menuRepository.hardDeleteMenuItem(id);
  },
};
