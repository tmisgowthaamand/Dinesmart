"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/hooks/useOrders";
import { OrderStatus } from "@/types";
import { ORDER_STATUS_COLORS } from "@/config/constants";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SmoothImage } from "@/components/ui/smooth-image";

const TRACKING_STEPS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
];

export default function CustomerOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { orders, loading, refresh } = useOrders();

  useEffect(() => {
    if (!user) return;
    const timer = setInterval(refresh, 8000);
    return () => clearInterval(timer);
  }, [user, refresh]);

  if (authLoading) {
    return <div className="p-12 text-center text-sm text-gray-500">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-secondary">Sign in to view orders</h1>
        <p className="mt-2 text-sm text-gray-600">
          Track live kitchen status and view your past DineSmart orders.
        </p>
        <Link href="/login" className="mt-5 inline-block">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-secondary">My Orders</h1>
          <p className="mt-1 text-sm text-gray-600">
            Live order tracking (auto-updates every 8 seconds).
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-xl bg-orange-100/60" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <p className="text-sm text-gray-500">You have not placed any orders yet.</p>
            <Link href="/menu" className="mt-4 inline-block">
              <Button>Explore Menu</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentIdx = TRACKING_STEPS.indexOf(order.status);
            return (
              <Card key={order.id}>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-100 pb-3">
                    <div>
                      <span className="font-display text-base font-bold text-secondary">
                        {order.orderNumber}
                      </span>
                      <span className="ml-2 text-xs text-gray-500">
                        {order.table ? `Table ${order.table.tableNumber}` : "Takeaway"} ·{" "}
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {order.payments && order.payments.length > 0 && (
                        <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                          Paid · {order.payments[0].method}
                        </span>
                      )}
                      <Badge className={ORDER_STATUS_COLORS[order.status] || ""}>
                        {order.status}
                      </Badge>
                      <span className="font-display text-base font-bold text-secondary">
                        {formatINR(order.total)}
                      </span>
                    </div>
                  </div>

                  {order.status !== "CANCELLED" && (
                    <div className="my-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {TRACKING_STEPS.map((step, idx) => {
                        const done = currentIdx >= idx;
                        return (
                          <div key={step} className="text-center">
                            <div
                              className={`h-1.5 w-full rounded-full ${
                                done ? "bg-primary" : "bg-orange-100"
                              }`}
                            />
                            <p
                              className={`mt-1 text-[10px] font-semibold ${
                                done ? "text-primary" : "text-gray-400"
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <ul className="mt-3 space-y-2.5 text-sm text-gray-600">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-orange-50 bg-cream/40 p-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-orange-100">
                            <SmoothImage
                              src={item.menuItem.image}
                              alt={item.menuItem.name}
                              widthHint={160}
                              qualityHint={70}
                            />
                          </div>
                          <div>
                            <p className="font-medium text-secondary">
                              {item.quantity}x {item.menuItem.name}
                            </p>
                            {item.notes && (
                              <p className="text-xs italic text-gray-500">Note: {item.notes}</p>
                            )}
                          </div>
                        </div>
                        <span className="font-semibold text-secondary">
                          {formatINR(Number(item.unitPrice) * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
