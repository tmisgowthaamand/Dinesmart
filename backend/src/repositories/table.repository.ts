import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const tableRepository = {
  findAll() {
    return prisma.restaurantTable.findMany({
      orderBy: { tableNumber: "asc" },
    });
  },

  findById(id: string) {
    return prisma.restaurantTable.findUnique({ where: { id } });
  },

  findByNumber(tableNumber: number) {
    return prisma.restaurantTable.findUnique({ where: { tableNumber } });
  },

  findByQrToken(qrToken: string) {
    return prisma.restaurantTable.findUnique({ where: { qrToken } });
  },

  create(data: Prisma.RestaurantTableCreateInput) {
    return prisma.restaurantTable.create({ data });
  },

  update(id: string, data: Prisma.RestaurantTableUpdateInput) {
    return prisma.restaurantTable.update({ where: { id }, data });
  },
};
