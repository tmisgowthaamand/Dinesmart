import { NextRequest } from "next/server";
import { OrderStatus, Role } from "@prisma/client";
import { orderService } from "@/services/order.service";
import { createOrderSchema, updateOrderStatusSchema } from "@/validations/order.schema";
import { getOptionalAuth, requireAuth } from "@/middleware/auth.middleware";
import { requireRoles } from "@/middleware/role.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const orderController = {
  async listOrders(req: NextRequest) {
    try {
      const user = await requireAuth();
      const statusParam = req.nextUrl.searchParams.get("status") as OrderStatus | null;
      const orders = await orderService.listOrders(user, statusParam || undefined);
      return ok(orders, "Orders retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async getOrder(id: string) {
    try {
      const user = await requireAuth();
      const order = await orderService.getOrderById(id, user);
      return ok(order, "Order retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async createOrder(req: NextRequest) {
    try {
      const body = await req.json();
      const parsed = createOrderSchema.parse(body);

      // Web orders (DINE_IN / TAKEAWAY) require an authenticated user; QR table orders may be guest or authenticated
      const user = parsed.qrToken ? await getOptionalAuth() : await requireAuth();

      // Discount can only be applied by staff (POS/Admin)
      const discountPercent =
        user && (user.role === Role.ADMIN || user.role === Role.CASHIER)
          ? parsed.discountPercent
          : 0;

      const order = await orderService.createOrder(
        { ...parsed, discountPercent },
        user?.id ?? null
      );
      return created(order, "Order placed successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async updateStatus(req: NextRequest, id: string) {
    try {
      const user = await requireAuth();
      const body = await req.json();
      const parsed = updateOrderStatusSchema.parse(body);
      const updated = await orderService.updateOrderStatus(id, parsed.status, user);
      return ok(updated, "Order status updated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async getKitchenQueue() {
    try {
      await requireRoles(Role.ADMIN, Role.KITCHEN);
      const orders = await orderService.getKitchenOrders();
      return ok(orders, "Kitchen orders retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
