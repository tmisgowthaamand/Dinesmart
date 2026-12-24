"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { MenuItem } from "@/types";
import { menuService } from "@/services/menu.service";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FoodCard } from "@/components/restaurant/FoodCard";
import { SmoothImage } from "@/components/ui/smooth-image";
import { useToast } from "@/components/ui/toast";

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  const { user } = useAuth();
  const { addItem, itemCount, qrToken } = useCart();
  const { toast } = useToast();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [related, setRelated] = useState<MenuItem[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    menuService
      .getMenuItem(id)
      .then((dish) => {
        setItem(dish);
        return menuService.getMenuItems({ categoryId: dish.categoryId, availableOnly: true });
      })
      .then((siblings) => {
        setRelated(siblings.filter((s) => s.id !== id).slice(0, 3));
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-orange-100/60" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-secondary">Dish not found</h1>
        <p className="mt-2 text-sm text-gray-600">
          This dish may have been removed or is no longer on the menu.
        </p>
        <Link href="/menu" className="mt-5 inline-block">
          <Button>Back to Menu</Button>
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    if (!user && !qrToken) {
      toast("Please sign in or register to add items to your cart", "error");
      router.push("/login");
      return;
    }
    addItem(item, quantity);
    toast(`${quantity}x ${item.name} added to cart`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
        {itemCount > 0 && (
          <Link href="/cart">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ShoppingBag className="h-4 w-4 text-primary" />
              View Cart ({itemCount})
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-8 overflow-hidden rounded-3xl border border-orange-100 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
        <div className="relative h-80 overflow-hidden rounded-2xl bg-orange-50 md:h-full md:min-h-[380px]">
          <SmoothImage
            src={item.image}
            alt={item.name}
            widthHint={800}
            qualityHint={80}
            priority
          />
          {!item.isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55">
              <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase text-danger">
                Currently Sold Out
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-primary">
                {item.category?.name || "Signature Dish"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-xs font-semibold text-secondary">
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.isVeg ? "bg-success" : "bg-danger"
                  }`}
                />
                {item.isVeg ? "Pure Vegetarian" : "Non-Vegetarian"}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold text-secondary sm:text-4xl">
              {item.name}
            </h1>

            <p className="mt-3 font-display text-2xl font-bold text-primary">
              {formatINR(item.price)}
              <span className="ml-2 font-sans text-xs font-normal text-gray-500">
                + 5% GST applicable at checkout
              </span>
            </p>

            <p className="mt-4 text-sm leading-relaxed text-gray-600">{item.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-orange-100 bg-cream/70 p-4 text-xs">
              <div className="flex items-center gap-2 text-secondary">
                <Clock className="h-4 w-4 text-primary" />
                <span>Freshly made · ~15 mins</span>
              </div>
              <div className="flex items-center gap-2 text-secondary">
                <Flame className="h-4 w-4 text-primary" />
                <span>Custom spice notes in cart</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-orange-100 pt-5">
            {item.isAvailable ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-2 py-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <Button size="lg" className="flex-1 gap-2 rounded-xl" onClick={handleAdd}>
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart · {formatINR(Number(item.price) * quantity)}
                </Button>
              </div>
            ) : (
              <Button disabled size="lg" variant="outline" className="w-full rounded-xl">
                Currently Unavailable
              </Button>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-secondary">
            More from {item.category?.name || "Our Kitchen"}
          </h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((dish) => (
              <FoodCard key={dish.id} item={dish} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
