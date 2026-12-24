"use client";

import React from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CartEntry } from "@/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CartItem({ entry }: { entry: CartEntry }) {
  const { updateQuantity, updateNotes, removeItem } = useCart();

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3.5">
        <img
          src={entry.menuItem.image}
          alt={entry.menuItem.name}
          className="h-16 w-16 rounded-lg object-cover"
        />
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                entry.menuItem.isVeg ? "bg-success" : "bg-danger"
              }`}
            />
            <h4 className="font-display text-sm font-semibold text-secondary">
              {entry.menuItem.name}
            </h4>
          </div>
          <p className="mt-0.5 text-xs text-gray-500">
            {formatINR(entry.menuItem.price)} each
          </p>
          <Input
            placeholder="Special cooking instructions (e.g. less spicy)"
            value={entry.notes || ""}
            onChange={(e) => updateNotes(entry.menuItem.id, e.target.value)}
            className="mt-2 h-8 max-w-xs text-xs"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-1.5 py-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => updateQuantity(entry.menuItem.id, entry.quantity - 1)}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="w-6 text-center text-sm font-semibold">{entry.quantity}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => updateQuantity(entry.menuItem.id, entry.quantity + 1)}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <p className="w-20 text-right font-display text-sm font-bold text-secondary">
          {formatINR(Number(entry.menuItem.price) * entry.quantity)}
        </p>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => removeItem(entry.menuItem.id)}
          className="text-gray-400 hover:text-danger"
          aria-label="Remove item"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
