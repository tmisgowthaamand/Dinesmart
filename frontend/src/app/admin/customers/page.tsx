"use client";

import React, { useEffect, useState } from "react";
import { Users, ShoppingBag, CalendarClock, RefreshCw } from "lucide-react";
import { User } from "@/types";
import { authService } from "@/services/auth.service";
import { formatDateTime } from "@/lib/utils";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<"ALL" | "CUSTOMER" | "STAFF">("ALL");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    authService
      .listUsers()
      .then(setUsers)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const customers = users.filter((u) => u.role === "CUSTOMER");
  const totalOrders = users.reduce((sum, u) => sum + (u._count?.orders ?? 0), 0);
  const totalReservations = users.reduce((sum, u) => sum + (u._count?.reservations ?? 0), 0);

  const visibleUsers = users.filter((u) => {
    if (filter === "CUSTOMER") return u.role === "CUSTOMER";
    if (filter === "STAFF") return u.role !== "CUSTOMER";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-secondary">Users & Customers</h1>
          <p className="text-sm text-gray-600">
            All registered accounts, order counts, and table reservations.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard
          title="Total Users"
          value={users.length}
          subtitle={`${customers.length} customers · ${users.length - customers.length} staff`}
          icon={Users}
        />
        <StatsCard
          title="Customer Orders"
          value={totalOrders}
          subtitle="Across registered accounts"
          icon={ShoppingBag}
        />
        <StatsCard
          title="Table Reservations"
          value={totalReservations}
          subtitle="Booked by registered users"
          icon={CalendarClock}
        />
      </div>

      <div className="flex gap-2">
        {(["ALL", "CUSTOMER", "STAFF"] as const).map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={filter === tab ? "default" : "outline"}
            onClick={() => setFilter(tab)}
          >
            {tab === "ALL"
              ? `All Users (${users.length})`
              : tab === "CUSTOMER"
              ? `Customers (${customers.length})`
              : `Staff (${users.length - customers.length})`}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Reservations</th>
              <th className="px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-50">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Loading users...
                </td>
              </tr>
            ) : visibleUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : (
              visibleUsers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-secondary">{c.name}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {c.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{c.email}</td>
                  <td className="px-4 py-3 text-gray-600">{c.phone || "—"}</td>
                  <td className="px-4 py-3 font-semibold">{c._count?.orders ?? 0}</td>
                  <td className="px-4 py-3 font-semibold">{c._count?.reservations ?? 0}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {c.createdAt ? formatDateTime(c.createdAt) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
