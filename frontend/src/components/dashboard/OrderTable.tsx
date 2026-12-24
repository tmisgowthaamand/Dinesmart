import React from "react";
import { OrderStatus } from "@/types";
import { ORDER_STATUS_COLORS } from "@/config/constants";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface OrderRow {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number | string;
  createdAt: string;
  table?: { tableNumber: number } | null;
  user?: { name: string } | null;
  _count?: { items: number };
}

export function OrderTable({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-orange-200 bg-white p-8 text-center text-sm text-gray-500">
        No recent orders found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer / Table</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-orange-50">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-orange-50/30">
              <td className="px-4 py-3 font-semibold text-secondary">{order.orderNumber}</td>
              <td className="px-4 py-3 text-gray-600">
                {order.table ? `Table ${order.table.tableNumber}` : "Takeaway"}
                {order.user?.name ? ` · ${order.user.name}` : ""}
              </td>
              <td className="px-4 py-3">
                <Badge className={ORDER_STATUS_COLORS[order.status] || ""}>{order.status}</Badge>
              </td>
              <td className="px-4 py-3 font-semibold text-secondary">{formatINR(order.total)}</td>
              <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(order.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
