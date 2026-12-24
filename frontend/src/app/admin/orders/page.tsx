"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Order, OrderStatus } from "@/types";
import { orderService } from "@/services/order.service";
import { ORDER_STATUS_COLORS } from "@/config/constants";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SmoothImage } from "@/components/ui/smooth-image";
import { useToast } from "@/components/ui/toast";

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "PREPARING", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["SERVED", "COMPLETED"],
  SERVED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    orderService
      .getOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await orderService.updateStatus(id, status);
      toast(`Order updated to ${status}`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Invalid transition", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-secondary">Order Management</h1>
          <p className="text-sm text-gray-600">
            Track every dine-in, QR, and takeaway order and advance its kitchen/serving status.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer / Table</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Next Step</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-50">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No orders placed yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const nextOptions = VALID_TRANSITIONS[order.status] || [];
                return (
                  <tr key={order.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-secondary">{order.orderNumber}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <p className="font-medium text-secondary">
                        {order.user?.name || "Walk-in / QR Guest"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.table ? `Table ${order.table.tableNumber}` : order.orderType}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <div className="space-y-1.5">
                        {order.items.map((i) => (
                          <div key={i.id} className="flex items-center gap-2">
                            <div className="h-7 w-7 shrink-0 overflow-hidden rounded border border-orange-100">
                              <SmoothImage
                                src={i.menuItem.image}
                                alt={i.menuItem.name}
                                widthHint={100}
                                qualityHint={70}
                              />
                            </div>
                            <span>
                              {i.quantity}x {i.menuItem.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      <p>{formatINR(order.total)}</p>
                      {order.payments && order.payments.length > 0 && (
                        <p className="text-[11px] font-semibold text-success">
                          Paid · {order.payments[0].method}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={ORDER_STATUS_COLORS[order.status] || ""}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {nextOptions.length === 0 ? (
                        <span className="text-xs text-gray-400">Finalized</span>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium"
                        >
                          <option value={order.status} disabled>
                            {order.status}
                          </option>
                          {nextOptions.map((s) => (
                            <option key={s} value={s}>
                              Move to {s}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
