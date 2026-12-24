import { OrderStatus, PaymentMethod, PaymentStatus, TableStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/utils/errors";

export const paymentService = {
  async listPayments() {
    return prisma.payment.findMany({
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            total: true,
            table: { select: { tableNumber: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  },

  async recordPayment(input: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
    reference?: string | null;
  }) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: input.orderId },
        include: { payments: true },
      });
      if (!order) throw new NotFoundError("Order not found");

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          amount: input.amount,
          method: input.method,
          status: PaymentStatus.PAID,
          reference: input.reference || null,
        },
      });

      const totalPaid =
        order.payments.reduce((sum, p) => sum + Number(p.amount), 0) + input.amount;

      if (totalPaid >= Number(order.total)) {
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.COMPLETED },
        });
        if (order.tableId) {
          await tx.restaurantTable.update({
            where: { id: order.tableId },
            data: { status: TableStatus.AVAILABLE },
          });
        }
      }

      return payment;
    });
  },
};
