import { apiRequest } from "./api";
import { Order, OrderStatus, OrderType, PaymentMethod } from "@/types";

export const orderService = {
  getOrders(status?: OrderStatus) {
    const qs = status ? `?status=${status}` : "";
    return apiRequest<Order[]>(`/orders${qs}`);
  },

  getOrder(id: string) {
    return apiRequest<Order>(`/orders/${id}`);
  },

  getKitchenOrders() {
    return apiRequest<Order[]>("/kitchen");
  },

  createOrder(data: {
    orderType: OrderType;
    tableId?: string | null;
    qrToken?: string | null;
    discountPercent?: number;
    notes?: string | null;
    paymentMethod?: PaymentMethod | null;
    paymentReference?: string | null;
    items: { menuItemId: string; quantity: number; notes?: string | null }[];
  }) {
    return apiRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateStatus(id: string, status: OrderStatus) {
    return apiRequest<Order>(`/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};
