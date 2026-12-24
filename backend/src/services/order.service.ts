import { OrderStatus, OrderType, PaymentMethod, PaymentStatus, Prisma, Role, TableStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { orderRepository } from "@/repositories/order.repository";
import { canTransitionOrderStatus, isStaffRole } from "@/lib/permissions";
import { AppError, ForbiddenError, NotFoundError } from "@/utils/errors";
import { AuthenticatedUser } from "@/middleware/auth.middleware";

export const orderService = {
  async listOrders(user: AuthenticatedUser, status?: OrderStatus) {
    const where: Prisma.OrderWhereInput = {
      ...(status ? { status } : {}),
      ...(isStaffRole(user.role) ? {} : { userId: user.id }),
    };
    return orderRepository.findMany(where);
  },

  async getOrderById(id: string, user: AuthenticatedUser) {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError("Order not found");
    if (!isStaffRole(user.role) && order.userId !== user.id) {
      throw new ForbiddenError("You can only view your own orders");
    }
    return order;
  },

  async getKitchenOrders() {
    return orderRepository.findKitchenQueue();
  },

  async createOrder(
    input: {
      orderType: OrderType;
      tableId?: string | null;
      qrToken?: string | null;
      discountPercent?: number;
      notes?: string | null;
      paymentMethod?: PaymentMethod | null;
      paymentReference?: string | null;
      items: { menuItemId: string; quantity: number; notes?: string | null }[];
    },
    userId?: string | null
  ) {
    return prisma.$transaction(async (tx) => {
      let resolvedTableId = input.tableId ?? null;

      if (input.qrToken) {
        const table = await tx.restaurantTable.findUnique({
          where: { qrToken: input.qrToken },
        });
        if (!table) {
          throw new NotFoundError("Invalid QR table token");
        }
        resolvedTableId = table.id;
      } else if (resolvedTableId) {
        const table = await tx.restaurantTable.findUnique({
          where: { id: resolvedTableId },
        });
        if (!table) {
          throw new NotFoundError("Selected table does not exist");
        }
      }

      if ((input.orderType === OrderType.DINE_IN || input.orderType === OrderType.QR_DINE_IN) && !resolvedTableId) {
        throw new AppError("A restaurant table is required for dine-in orders", 400);
      }

      // Fetch authoritative menu item prices from database
      const itemIds = input.items.map((i) => i.menuItemId);
      const dbItems = await tx.menuItem.findMany({
        where: { id: { in: itemIds }, isDeleted: false },
      });

      const itemMap = new Map(dbItems.map((m) => [m.id, m]));
      let subtotal = 0;

      const orderItemsData = input.items.map((requested) => {
        const dbItem = itemMap.get(requested.menuItemId);
        if (!dbItem) {
          throw new NotFoundError(`Menu item ${requested.menuItemId} not found`);
        }
        if (!dbItem.isAvailable) {
          throw new AppError(`${dbItem.name} is currently unavailable`, 400);
        }
        const unitPrice = Number(dbItem.price);
        subtotal += unitPrice * requested.quantity;
        return {
          menuItemId: dbItem.id,
          quantity: requested.quantity,
          unitPrice: dbItem.price,
          notes: requested.notes || null,
        };
      });

      const settings = await tx.restaurantSettings.findFirst();
      const taxRate = settings ? Number(settings.taxRate) : 5;
      const discountPercent = input.discountPercent ?? 0;

      const discount = Number(((subtotal * discountPercent) / 100).toFixed(2));
      const taxableAmount = Math.max(0, subtotal - discount);
      const tax = Number(((taxableAmount * taxRate) / 100).toFixed(2));
      const total = Number((taxableAmount + tax).toFixed(2));

      const orderCount = await tx.order.count();
      const orderNumber = `ORD-${1001 + orderCount}-${Math.floor(100 + Math.random() * 900)}`;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: userId ?? null,
          tableId: resolvedTableId,
          orderType: input.qrToken ? OrderType.QR_DINE_IN : input.orderType,
          status: OrderStatus.PENDING,
          subtotal,
          tax,
          discount,
          total,
          notes: input.notes || null,
          items: {
            create: orderItemsData,
          },
          ...(input.paymentMethod
            ? {
                payments: {
                  create: {
                    amount: total,
                    method: input.paymentMethod,
                    status: PaymentStatus.PAID,
                    reference: input.paymentReference || null,
                  },
                },
              }
            : {}),
        },
        include: {
          table: { select: { id: true, tableNumber: true } },
          payments: true,
          items: {
            include: {
              menuItem: { select: { id: true, name: true, image: true, isVeg: true } },
            },
          },
        },
      });

      if (resolvedTableId) {
        await tx.restaurantTable.update({
          where: { id: resolvedTableId },
          data: { status: TableStatus.OCCUPIED },
        });
      }

      return created;
    });
  },

  async updateOrderStatus(id: string, nextStatus: OrderStatus, user: AuthenticatedUser) {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError("Order not found");

    if (!isStaffRole(user.role)) {
      // Customers may only cancel their own PENDING order
      if (order.userId !== user.id || nextStatus !== OrderStatus.CANCELLED || order.status !== OrderStatus.PENDING) {
        throw new ForbiddenError("You can only cancel your own pending orders");
      }
    }

    if (user.role === Role.KITCHEN && nextStatus === OrderStatus.CANCELLED) {
      throw new ForbiddenError("Kitchen staff cannot cancel orders");
    }

    if (!canTransitionOrderStatus(order.status, nextStatus)) {
      throw new AppError(`Invalid order status transition from ${order.status} to ${nextStatus}`, 400);
    }

    const updated = await orderRepository.updateStatus(id, nextStatus);

    if (
      (nextStatus === OrderStatus.COMPLETED || nextStatus === OrderStatus.CANCELLED) &&
      order.tableId
    ) {
      await prisma.restaurantTable.update({
        where: { id: order.tableId },
        data: { status: TableStatus.AVAILABLE },
      });
    }

    return updated;
  },
};
