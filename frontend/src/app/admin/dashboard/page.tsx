"use client";

import React, { useEffect, useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Users,
  CalendarClock,
  Utensils,
} from "lucide-react";
import { DashboardData } from "@/types";
import { billingService } from "@/services/billing.service";
import { formatINR } from "@/lib/utils";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { OrderTable } from "@/components/dashboard/OrderTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    billingService
      .getDashboard()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-gray-500">Loading dashboard metrics...</div>;
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-700">
        Unable to load dashboard analytics. Ensure the backend and PostgreSQL database are running.
      </div>
    );
  }

  const { metrics } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-secondary">Admin Dashboard</h1>
        <p className="text-sm text-gray-600">
          Real-time restaurant performance, orders, tables, and revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={formatINR(metrics.totalRevenue)}
          subtitle={`Today: ${formatINR(metrics.todayRevenue)}`}
          icon={IndianRupee}
        />
        <StatsCard
          title="Total Orders"
          value={metrics.totalOrders}
          subtitle={`${metrics.pendingOrders} active · ${metrics.completedOrders} completed`}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Tables"
          value={`${metrics.availableTables} Free`}
          subtitle={`${metrics.occupiedTables} currently occupied`}
          icon={Utensils}
        />
        <StatsCard
          title="Customers & Bookings"
          value={metrics.totalCustomers}
          subtitle={`${metrics.upcomingReservations} upcoming reservations`}
          icon={Users}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesChart data={data.salesChart} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Popular Dishes</CardTitle>
          </CardHeader>
          <CardContent>
            {data.popularDishes.length === 0 ? (
              <p className="text-sm text-gray-500">No dish sales recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {data.popularDishes.map((dish, idx) => (
                  <div
                    key={dish.menuItemId}
                    className="flex items-center justify-between border-b border-orange-50 pb-2.5 text-sm last:border-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-primary">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-secondary">{dish.name}</p>
                        <p className="text-xs text-gray-500">{formatINR(dish.price)}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-secondary">
                      {dish.quantitySold} sold
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-secondary">Recent Orders</h2>
        <OrderTable orders={data.recentOrders} />
      </div>
    </div>
  );
}
