"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Minus, ShoppingCart, ArrowUpRight } from "lucide-react";
import { MenuItem } from "@/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { SmoothImage } from "@/components/ui/smooth-image";
import { useToast } from "@/components/ui/toast";

export function FoodCard({ item }: { item: MenuItem }) {
  const router = useRouter();
  const { user } = useAuth();
  const { items, addItem, updateQuantity, qrToken } = useCart();
  const { toast } = useToast();

  const cartEntry = items.find((e) => e.menuItem.id === item.id);
  const qty = cartEntry?.quantity ?? 0;

  const handleAdd = () => {
    if (!user && !qrToken) {
      toast("Please sign in or register to add items to your cart", "error");
      router.push("/login");
      return;
    }
    addItem(item, 1);
    toast(`${item.name} added to cart`);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-orange-100/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md">
      <Link href={`/menu/${item.id}`} className="relative block h-52 w-full overflow-hidden bg-orange-50">
        <SmoothImage
          src={item.image}
          alt={item.name}
          widthHint={480}
          qualityHint={70}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm">
          <span
            className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
              item.isVeg ? "border-success" : "border-danger"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                item.isVeg ? "bg-success" : "bg-danger"
              }`}
            />
          </span>
          <span className="text-secondary">{item.isVeg ? "Veg" : "Non-Veg"}</span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-secondary/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
          {formatINR(item.price)}
        </div>
        {!item.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-danger">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {item.category && (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                {item.category.name}
              </p>
            )}
            <Link
              href={`/menu/${item.id}`}
              className="mt-0.5 inline-flex items-center gap-1 font-display text-lg font-semibold text-secondary transition-colors hover:text-primary"
            >
              <span className="truncate">{item.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          </div>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-600">
          {item.description}
        </p>

        <div className="mt-4 flex items-center gap-2">
          {!item.isAvailable ? (
            <Button disabled variant="outline" size="sm" className="w-full">
              Currently Unavailable
            </Button>
          ) : qty > 0 ? (
            <div className="flex w-full items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-2 py-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.id, qty - 1)}
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="text-sm font-bold text-secondary">{qty} in cart</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => updateQuantity(item.id, qty + 1)}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <Button size="sm" className="w-full gap-1.5 rounded-xl" onClick={handleAdd}>
              <ShoppingCart className="h-3.5 w-3.5" />
              Add · {formatINR(item.price)}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
