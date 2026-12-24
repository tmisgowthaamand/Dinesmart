"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChefHat, Clock, LogOut, RefreshCw } from "lucide-react";
import { Order, OrderStatus } from "@/types";
import { orderService } from "@/services/order.service";
import { useAuth } from "@/context/AuthContext";
import { ORDER_STATUS_COLORS } from "@/config/constants";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function KitchenPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = useCallback(async () => {
    try {
      const data = await orderService.getKitchenOrders();
      setOrders(data);
    } catch {
      // Handled by UI state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user || (user.role !== "KITCHEN" && user.role !== "ADMIN")) return;
    loadQueue();
    const interval = setInterval(loadQueue, 6000);
    return () => clearInterval(interval);
  }, [user, loadQueue]);

  const advanceStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await orderService.updateStatus(orderId, nextStatus);
      toast(`Order updated to ${nextStatus}`);
      loadQueue();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to update order", "error");
    }
  };

  if (authLoading) {
    return <div className="p-12 text-center text-sm">Loading...</div>;
  }

  if (!user || (user.role !== "KITCHEN" && user.role !== "ADMIN")) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-secondary">
          Kitchen Staff Access Required
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Sign in with a Kitchen or Admin account to view live kitchen tickets.
        </p>
        <Link href="/login" className="mt-5">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-orange-100 bg-secondary px-4 py-4 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ChefHat className="h-7 w-7 text-primary" />
            <div>
              <h1 className="font-display text-lg font-bold sm:text-xl">Kitchen Display System</h1>
              <p className="text-xs text-gray-400">Auto-refreshes every 6 seconds</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadQueue}
              className="gap-1.5 border-gray-600 bg-transparent text-white hover:bg-gray-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            <Link href="/">
              <Button size="sm" variant="ghost" className="text-gray-300">
                Home
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={logout}
              className="gap-1 text-red-300 hover:bg-gray-800 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        {loading ? (
          <p className="text-center text-sm text-gray-500">Loading kitchen queue...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-orange-200 bg-white p-14 text-center">
            <p className="font-display text-lg font-semibold text-secondary">
              All caught up! No active kitchen orders.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <Card key={order.id} className="flex flex-col border-orange-200">
                <CardHeader className="border-b border-orange-50 pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle>{order.orderNumber}</CardTitle>
                    <Badge className={ORDER_STATUS_COLORS[order.status] || ""}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-semibold text-primary">
                      {order.table ? `Table ${order.table.tableNumber}` : "Takeaway"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col justify-between pt-4">
                  <div>
                    <ul className="space-y-2 text-sm">
                      {order.items.map((item) => (
                        <li key={item.id} className="border-b border-orange-50 pb-1.5">
                          <div className="flex justify-between font-medium text-secondary">
                            <span>
                              {item.quantity}x {item.menuItem.name}
                            </span>
                          </div>
                          {item.notes && (
                            <p className="text-xs italic text-primary">Note: {item.notes}</p>
                          )}
                        </li>
                      ))}
                    </ul>

                    {order.notes && (
                      <div className="mt-3 rounded-lg bg-orange-50 p-2 text-xs text-primary-700">
                        Order Note: {order.notes}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {order.status === "PENDING" && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => advanceStatus(order.id, "CONFIRMED")}
                      >
                        Confirm Order
                      </Button>
                    )}
                    {(order.status === "PENDING" || order.status === "CONFIRMED") && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => advanceStatus(order.id, "PREPARING")}
                      >
                        Start Preparing
                      </Button>
                    )}
                    {order.status === "PREPARING" && (
                      <Button
                        size="sm"
                        variant="success"
                        className="flex-1"
                        onClick={() => advanceStatus(order.id, "READY")}
                      >
                        Mark Ready
                      </Button>
                    )}
                    {order.status === "READY" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => advanceStatus(order.id, "SERVED")}
                      >
                        Mark Served
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
