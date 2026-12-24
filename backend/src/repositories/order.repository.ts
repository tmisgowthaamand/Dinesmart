import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const orderInclude = {
  user: { select: { id: true, name: true, email: true, phone: true } },
  table: { select: { id: true, tableNumber: true, capacity: true } },
  items: {
    include: {
      menuItem: { select: { id: true, name: true, image: true, isVeg: true } },
    },
  },
  payments: true,
  invoice: true,
} satisfies Prisma.OrderInclude;

export const orderRepository = {
  findMany(where: Prisma.OrderWhereInput, take = 50, skip = 0) {
    return prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      take,
      skip,
    });
  },

  findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });
  },

  findKitchenQueue() {
    return prisma.order.findMany({
      where: {
        status: {
          in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
        },
      },
      include: orderInclude,
      orderBy: { createdAt: "asc" },
    });
  },

  updateStatus(id: string, status: OrderStatus) {
    return prisma.order.update({
      where: { id },
      data: { status },
      include: orderInclude,
    });
  },
};
