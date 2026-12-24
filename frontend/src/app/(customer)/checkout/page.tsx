"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Smartphone, Banknote } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/context/AuthContext";
import { OrderType, PaymentMethod, RestaurantTable } from "@/types";
import { tableService } from "@/services/table.service";
import { orderService } from "@/services/order.service";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SmoothImage } from "@/components/ui/smooth-image";
import { useToast } from "@/components/ui/toast";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; icon: typeof Smartphone }[] = [
  { value: "UPI", label: "UPI", icon: Smartphone },
  { value: "CARD", label: "Card", icon: CreditCard },
  { value: "CASH", label: "Cash", icon: Banknote },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, tax, total, qrToken, tableNumber, clearCart } = useCart();
  const { toast } = useToast();

  const [orderType, setOrderType] = useState<OrderType>(qrToken ? "QR_DINE_IN" : "DINE_IN");
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedTableId, setSelectedTableId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    tableService
      .getTables()
      .then((data) => {
        setTables(data);
        if (data.length > 0) setSelectedTableId(data[0].id);
      })
      .catch(() => {});
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const order = await orderService.createOrder({
        orderType: qrToken ? "QR_DINE_IN" : orderType,
        tableId: qrToken ? undefined : orderType === "DINE_IN" ? selectedTableId : null,
        qrToken: qrToken || undefined,
        notes: notes || null,
        paymentMethod,
        paymentReference: paymentReference.trim() || null,
        items: items.map((entry) => ({
          menuItemId: entry.menuItem.id,
          quantity: entry.quantity,
          notes: entry.notes || null,
        })),
      });
      setPlacedOrderNumber(order.orderNumber);
      clearCart();
      toast(`Order ${order.orderNumber} placed (${paymentMethod})!`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to place order", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user && !qrToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <h1 className="font-display text-2xl font-bold text-secondary">
              Sign in to Complete Your Order
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Already a customer? Sign in, or register in seconds to place and track your order.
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

  if (placedOrderNumber) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
            <h1 className="mt-4 font-display text-2xl font-bold text-secondary">
              Order Confirmed!
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Your order <span className="font-bold text-secondary">{placedOrderNumber}</span> has
              been sent to our kitchen with payment method{" "}
              <span className="font-semibold text-primary">{paymentMethod}</span>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => router.push("/orders")}>Track Orders</Button>
              <Button variant="outline" onClick={() => router.push("/menu")}>
                Order More
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm text-gray-600">Your cart is empty.</p>
        <Button className="mt-4" onClick={() => router.push("/menu")}>
          Back to Menu
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order & Payment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {qrToken ? (
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm font-medium text-primary-700">
                QR Dine-In — Table {tableNumber}
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Order Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["DINE_IN", "TAKEAWAY"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        suppressHydrationWarning
                        onClick={() => setOrderType(t)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                          orderType === t
                            ? "border-primary bg-orange-50 text-primary"
                            : "border-gray-200 text-gray-600"
                        }`}
                      >
                        {t === "DINE_IN" ? "Dine-In" : "Takeaway"}
                      </button>
                    ))}
                  </div>
                </div>

                {orderType === "DINE_IN" && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">
                      Select Table
                    </label>
                    <select
                      value={selectedTableId}
                      onChange={(e) => setSelectedTableId(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
                    >
                      {tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          Table {t.tableNumber} ({t.capacity} seats)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                Payment Method (Dine-In & Takeaway)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setPaymentMethod(opt.value)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-primary bg-orange-50 text-primary"
                          : "border-gray-200 text-gray-600 hover:border-orange-200"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {paymentMethod !== "CASH" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  {paymentMethod === "UPI" ? "UPI ID / Transaction Ref (Optional)" : "Card Ref (Optional)"}
                </label>
                <Input
                  placeholder={paymentMethod === "UPI" ? "e.g. nirmal@upi" : "Last 4 digits or ref"}
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Kitchen Notes (Optional)
              </label>
              <Input
                placeholder="Allergies, spice level, cutlery requests..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bill Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {items.map((e) => (
              <div key={e.menuItem.id} className="flex items-center justify-between gap-2 text-gray-600">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-md border border-orange-100">
                    <SmoothImage
                      src={e.menuItem.image}
                      alt={e.menuItem.name}
                      widthHint={120}
                      qualityHint={70}
                    />
                  </div>
                  <span>
                    {e.quantity}x {e.menuItem.name}
                  </span>
                </div>
                <span className="font-medium text-secondary">
                  {formatINR(Number(e.menuItem.price) * e.quantity)}
                </span>
              </div>
            ))}
            <hr className="border-orange-100" />
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>GST (5%)</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Payment Method</span>
              <span className="font-semibold text-secondary">{paymentMethod}</span>
            </div>
            <div className="flex justify-between font-display text-lg font-bold text-secondary">
              <span>Total Payable</span>
              <span>{formatINR(total)}</span>
            </div>

            <Button type="submit" size="lg" className="mt-4 w-full" disabled={submitting}>
              {submitting ? "Placing Order..." : `Place Order · ${formatINR(total)}`}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
