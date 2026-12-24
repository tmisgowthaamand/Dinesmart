"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { Category } from "@/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface MenuFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
  vegFilter: "ALL" | "VEG" | "NON_VEG";
  onVegFilterChange: (val: "ALL" | "VEG" | "NON_VEG") => void;
  search: string;
  onSearchChange: (val: string) => void;
  totalCount?: number;
}

export function MenuFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  vegFilter,
  onVegFilterChange,
  search,
  onSearchChange,
  totalCount,
}: MenuFilterProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
          <Input
            placeholder="Search 50+ dishes: biryani, dosa, paneer, kulfi, filter coffee..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-11 rounded-xl border-orange-200/80 pl-10 pr-10 text-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-orange-50 hover:text-secondary"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-orange-100 bg-cream p-1">
          {(["ALL", "VEG", "NON_VEG"] as const).map((type) => (
            <button
              key={type}
              type="button"
              suppressHydrationWarning
              onClick={() => onVegFilterChange(type)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
                vegFilter === type
                  ? "bg-white text-secondary shadow-sm"
                  : "text-gray-600 hover:text-secondary"
              )}
            >
              {type === "ALL" ? "All Dishes" : type === "VEG" ? "Pure Veg" : "Non-Veg"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => onSelectCategory("")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
              selectedCategory === ""
                ? "bg-primary text-white shadow-sm"
                : "bg-orange-50 text-secondary hover:bg-orange-100"
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              suppressHydrationWarning
              onClick={() => onSelectCategory(cat.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                selectedCategory === cat.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-orange-50 text-secondary hover:bg-orange-100"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {typeof totalCount === "number" && (
          <span className="text-xs font-medium text-gray-500">
            Showing {totalCount} {totalCount === 1 ? "dish" : "dishes"}
          </span>
        )}
      </div>
    </div>
  );
}
