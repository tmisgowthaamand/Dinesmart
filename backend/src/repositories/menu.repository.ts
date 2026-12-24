import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface MenuFilterParams {
  categoryId?: string;
  isVeg?: boolean;
  availableOnly?: boolean;
  search?: string;
}

export const menuRepository = {
  findCategories() {
    return prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            menuItems: { where: { isDeleted: false } },
          },
        },
      },
    });
  },

  findCategoryById(id: string) {
    return prisma.category.findUnique({ where: { id } });
  },

  createCategory(data: Prisma.CategoryCreateInput) {
    return prisma.category.create({ data });
  },

  updateCategory(id: string, data: Prisma.CategoryUpdateInput) {
    return prisma.category.update({ where: { id }, data });
  },

  deleteCategory(id: string) {
    return prisma.category.delete({ where: { id } });
  },

  findMenuItems(filters: MenuFilterParams) {
    const where: Prisma.MenuItemWhereInput = {
      isDeleted: false,
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters.isVeg !== undefined ? { isVeg: filters.isVeg } : {}),
      ...(filters.availableOnly ? { isAvailable: true } : {}),
      ...(filters.search
        ? {
            OR: [
              { name: { contains: filters.search, mode: "insensitive" } },
              { description: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    return prisma.menuItem.findMany({
      where,
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
    });
  },

  findMenuItemById(id: string) {
    return prisma.menuItem.findFirst({
      where: { id, isDeleted: false },
      include: { category: { select: { id: true, name: true } } },
    });
  },

  createMenuItem(data: Prisma.MenuItemUncheckedCreateInput) {
    return prisma.menuItem.create({
      data,
      include: { category: { select: { id: true, name: true } } },
    });
  },

  updateMenuItem(id: string, data: Prisma.MenuItemUncheckedUpdateInput) {
    return prisma.menuItem.update({
      where: { id },
      data,
      include: { category: { select: { id: true, name: true } } },
    });
  },

  async countOrderReferences(menuItemId: string) {
    return prisma.orderItem.count({ where: { menuItemId } });
  },

  softDeleteMenuItem(id: string) {
    return prisma.menuItem.update({
      where: { id },
      data: { isDeleted: true, isAvailable: false },
    });
  },

  hardDeleteMenuItem(id: string) {
    return prisma.menuItem.delete({ where: { id } });
  },
};
