import { OrderStatus, Role } from "@prisma/client";

export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  PREPARING: [OrderStatus.READY],
  READY: [OrderStatus.SERVED, OrderStatus.COMPLETED],
  SERVED: [OrderStatus.COMPLETED],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return true;
  return VALID_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isStaffRole(role: Role): boolean {
  return role === Role.ADMIN || role === Role.KITCHEN || role === Role.CASHIER;
}
