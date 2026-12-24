import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/utils/errors";

export const billingService = {
  async generateInvoice(input: { orderId: string; discountAmount?: number; taxRate?: number }) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: input.orderId },
        include: {
          items: { include: { menuItem: true } },
          table: true,
          invoice: true,
          payments: true,
        },
      });
      if (!order) throw new NotFoundError("Order not found");

      const settings = await tx.restaurantSettings.findFirst();
      const effectiveTaxRate = input.taxRate ?? (settings ? Number(settings.taxRate) : 5);
      const subtotal = Number(order.subtotal);
      const discount = input.discountAmount !== undefined ? input.discountAmount : Number(order.discount);
      const taxable = Math.max(0, subtotal - discount);
      const tax = Number(((taxable * effectiveTaxRate) / 100).toFixed(2));
      const total = Number((taxable + tax).toFixed(2));

      await tx.order.update({
        where: { id: order.id },
        data: { discount, tax, total },
      });

      if (order.invoice) {
        return tx.invoice.update({
          where: { id: order.invoice.id },
          data: { subtotal, discount, tax, total },
          include: {
            order: {
              include: {
                table: true,
                items: { include: { menuItem: true } },
                payments: true,
              },
            },
          },
        });
      }

      const invoiceCount = await tx.invoice.count();
      const invoiceNumber = `INV-${new Date().getFullYear()}-${1001 + invoiceCount}`;

      return tx.invoice.create({
        data: {
          orderId: order.id,
          invoiceNumber,
          subtotal,
          discount,
          tax,
          total,
        },
        include: {
          order: {
            include: {
              table: true,
              items: { include: { menuItem: true } },
              payments: true,
            },
          },
        },
      });
    });
  },
};
