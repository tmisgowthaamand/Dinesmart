"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Category, MenuItem } from "@/types";
import { menuService } from "@/services/menu.service";
import { MenuFilter } from "@/components/restaurant/MenuFilter";
import { FoodCard } from "@/components/restaurant/FoodCard";

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("categoryId") || "";
  const initialSearch = searchParams.get("search") || "";

  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [vegFilter, setVegFilter] = useState<"ALL" | "VEG" | "NON_VEG">("ALL");
  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    menuService.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    menuService
      .getMenuItems({
        categoryId: selectedCategory || undefined,
        isVeg: vegFilter === "ALL" ? undefined : vegFilter === "VEG",
        search: search.trim() || undefined,
      })
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, vegFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Freshly Prepared · Prices in INR (₹)
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-secondary sm:text-4xl">
          Digital Food Menu
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Explore 50+ handcrafted Indian dishes, click any dish for full details, or add directly to your cart.
        </p>
      </div>

      <MenuFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        vegFilter={vegFilter}
        onVegFilterChange={setVegFilter}
        search={search}
        onSearchChange={setSearch}
        totalCount={items.length}
      />

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-orange-100/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <p className="font-display text-lg font-semibold text-secondary">
            No dishes match your filter
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-gray-500">Loading menu...</div>}>
      <MenuContent />
    </Suspense>
  );
}
