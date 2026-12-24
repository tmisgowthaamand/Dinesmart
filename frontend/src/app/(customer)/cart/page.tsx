"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { CartItem } from "@/components/restaurant/CartItem";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, tax, total, tableNumber, clearCart, qrToken } = useCart();

  if (!authLoading && !user && !qrToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <ShoppingBag className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-3 font-display text-2xl font-bold text-secondary">
              Sign in to Order
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Please sign in or create a customer account so your cart and orders are saved to your profile.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/login">
                <Button>Sign In</Button>
              </Link>
              <Link href="/register">
                <Button variant="outline">Register</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-secondary">Your Cart</h1>
          {tableNumber && (
            <p className="mt-1 text-sm font-medium text-primary">
              QR Table Session: Table {tableNumber}
            </p>
          )}
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart} className="text-danger">
            Clear Cart
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-orange-200 bg-white p-14 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-orange-300" />
          <h2 className="mt-3 font-display text-xl font-semibold text-secondary">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Explore our authentic Indian dishes and add your favourites.
          </p>
          <Link href="/menu" className="mt-5 inline-block">
            <Button>Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((entry) => (
              <CartItem key={entry.menuItem.id} entry={entry} />
            ))}
          </div>

          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span>{formatINR(tax)}</span>
                </div>
                <hr className="border-orange-100" />
                <div className="flex justify-between font-display text-lg font-bold text-secondary">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
                <Link href="/checkout" className="mt-4 block">
                  <Button className="w-full gap-2" size="lg">
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
