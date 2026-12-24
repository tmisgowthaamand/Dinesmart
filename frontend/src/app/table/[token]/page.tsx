"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QrCode, ShoppingBag, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FoodCard } from "@/components/restaurant/FoodCard";
import { MenuFilter } from "@/components/restaurant/MenuFilter";
import { Category, MenuItem, RestaurantTable } from "@/types";
import { tableService } from "@/services/table.service";
import { menuService } from "@/services/menu.service";
import { useCart } from "@/hooks/useCart";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function QrTableOrderingPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token || "";
  const { setTableSession, itemCount, total } = useCart();

  const [table, setTable] = useState<RestaurantTable | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [vegFilter, setVegFilter] = useState<"ALL" | "VEG" | "NON_VEG">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    tableService
      .validateQr(token)
      .then((tbl) => {
        setTable(tbl);
        setTableSession(tbl.qrToken, tbl.tableNumber);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Invalid QR code");
      })
      .finally(() => setLoading(false));

    menuService.getCategories().then(setCategories).catch(() => {});
  }, [token]);

  useEffect(() => {
    menuService
      .getMenuItems({
        categoryId: selectedCategory || undefined,
        isVeg: vegFilter === "ALL" ? undefined : vegFilter === "VEG",
        availableOnly: true,
        search: search.trim() || undefined,
      })
      .then(setItems)
      .catch(() => {});
  }, [selectedCategory, vegFilter, search]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-gray-500">
            Validating Table QR code...
          </div>
        ) : error || !table ? (
          <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-danger" />
            <h1 className="mt-3 font-display text-xl font-bold text-secondary">
              Invalid QR Code
            </h1>
            <p className="mt-2 text-sm text-gray-600">{error || "Table not found."}</p>
            <Link href="/menu" className="mt-5 inline-block">
              <Button>Browse General Menu</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-orange-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-primary">
                  <QrCode className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-secondary">
                    Table {table.tableNumber} — QR Ordering
                  </h1>
                  <p className="text-xs text-gray-500">
                    Seats {table.capacity} · Orders go straight to the kitchen
                  </p>
                </div>
              </div>

              {itemCount > 0 && (
                <Link href="/checkout">
                  <Button className="gap-2">
                    <ShoppingBag className="h-4 w-4" />
                    Checkout ({itemCount} items · {formatINR(total)})
                  </Button>
                </Link>
              )}
            </div>

            <MenuFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              vegFilter={vegFilter}
              onVegFilterChange={setVegFilter}
              search={search}
              onSearchChange={setSearch}
            />

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <FoodCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
