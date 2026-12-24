"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Printer, Receipt, Plus, CreditCard, LogOut } from "lucide-react";
import { MenuItem, Order, Payment, PaymentMethod, RestaurantTable } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { orderService } from "@/services/order.service";
import { billingService } from "@/services/billing.service";
import { menuService } from "@/services/menu.service";
import { tableService } from "@/services/table.service";
import { RESTAURANT_ADDRESS, RESTAURANT_NAME, RESTAURANT_PHONE } from "@/config/constants";
import { formatDateTime, formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function PosPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { toast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Quick POS order creation
  const [quickTableId, setQuickTableId] = useState("");
  const [quickItems, setQuickItems] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);

  // Billing & Payment
  const [discountAmount, setDiscountAmount] = useState("0");
  const [taxRate, setTaxRate] = useState("5");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [paymentRef, setPaymentRef] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState<string | null>(null);

  const loadAll = async () => {
    const [ordData, payData, menuData, tblData] = await Promise.all([
      orderService.getOrders(),
      billingService.getPayments(),
      menuService.getMenuItems({ availableOnly: true }),
      tableService.getTables(),
    ]);
    setOrders(ordData);
    setPayments(payData);
    setMenuItems(menuData);
    setTables(tblData);
    if (!quickTableId && tblData.length > 0) setQuickTableId(tblData[0].id);
    if (selectedOrder) {
      const updated = ordData.find((o) => o.id === selectedOrder.id);
      if (updated) setSelectedOrder(updated);
    }
  };

  useEffect(() => {
    if (user && (user.role === "CASHIER" || user.role === "ADMIN")) {
      loadAll().catch(() => {});
    }
  }, [user]);

  const addQuickItem = (item: MenuItem) => {
    setQuickItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  };

  const handleCreatePosOrder = async () => {
    if (quickItems.length === 0) return;
    try {
      const created = await orderService.createOrder({
        orderType: "DINE_IN",
        tableId: quickTableId,
        items: quickItems.map((q) => ({ menuItemId: q.menuItem.id, quantity: q.quantity })),
      });
      setQuickItems([]);
      setSelectedOrder(created);
      toast(`POS Order ${created.orderNumber} created`);
      loadAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to create order", "error");
    }
  };

  const handleGenerateInvoice = async () => {
    if (!selectedOrder) return;
    try {
      const inv = await billingService.generateInvoice({
        orderId: selectedOrder.id,
        discountAmount: Number(discountAmount) || 0,
        taxRate: Number(taxRate) || 5,
      });
      setInvoiceNumber(inv.invoiceNumber);
      toast(`Invoice ${inv.invoiceNumber} generated`);
      loadAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Invoice generation failed", "error");
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedOrder) return;
    try {
      await billingService.recordPayment({
        orderId: selectedOrder.id,
        amount: Number(selectedOrder.total),
        method: paymentMethod,
        reference: paymentRef || undefined,
      });
      setPaymentRef("");
      toast("Payment recorded and order settled!");
      loadAll();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Payment failed", "error");
    }
  };

  if (authLoading) return <div className="p-12 text-center text-sm">Loading...</div>;

  if (!user || (user.role !== "CASHIER" && user.role !== "ADMIN")) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-secondary">
          Cashier / POS Access Required
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Please sign in with a Cashier or Admin account to access POS Billing.
        </p>
        <Link href="/login" className="mt-5">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="no-print border-b border-orange-100 bg-secondary px-4 py-4 text-white sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Receipt className="h-6 w-6 text-primary" />
            <h1 className="font-display text-lg font-bold sm:text-xl">DineSmart POS & Billing</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button size="sm" variant="ghost" className="text-gray-300">
                Back to Home
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={logout}
              className="gap-1 text-red-300 hover:bg-gray-800 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-3">
        {/* Left: Active Orders + Quick POS Order */}
        <div className="no-print space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Select Order for Billing</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {orders.slice(0, 8).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setSelectedOrder(o);
                    setDiscountAmount(String(o.discount || 0));
                    setInvoiceNumber(o.invoice?.invoiceNumber || null);
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selectedOrder?.id === o.id
                      ? "border-primary bg-orange-50 shadow-sm"
                      : "border-orange-100 bg-white hover:border-orange-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-secondary">
                      {o.orderNumber}
                    </span>
                    <span className="text-xs font-semibold text-primary">{o.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    {o.table ? `Table ${o.table.tableNumber}` : "Takeaway"} · {o.items.length} items
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-secondary">
                    {formatINR(o.total)}
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                Quick POS Order
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={quickTableId}
                  onChange={(e) => setQuickTableId(e.target.value)}
                  className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      Table {t.tableNumber}
                    </option>
                  ))}
                </select>
                {quickItems.length > 0 && (
                  <Button size="sm" onClick={handleCreatePosOrder}>
                    Create Order ({quickItems.reduce((s, q) => s + q.quantity, 0)} items)
                  </Button>
                )}
              </div>

              <div className="grid max-h-60 gap-2 overflow-y-auto sm:grid-cols-3">
                {menuItems.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => addQuickItem(m)}
                    className="rounded-lg border border-orange-100 bg-white p-2.5 text-left text-xs hover:border-primary"
                  >
                    <p className="font-semibold text-secondary">{m.name}</p>
                    <p className="text-primary font-bold">{formatINR(m.price)}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-xs">
                {payments.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between border-b border-orange-50 pb-2"
                  >
                    <span>
                      <strong>{p.order?.orderNumber}</strong> · {p.method}
                      {p.reference ? ` (${p.reference})` : ""}
                    </span>
                    <span className="font-bold text-success">{formatINR(p.amount)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Invoice & Payment Panel */}
        <div>
          <Card className="sticky top-6">
            <CardHeader className="border-b border-orange-100">
              <div className="flex items-center justify-between">
                <CardTitle>Invoice & Payment</CardTitle>
                {selectedOrder && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="no-print gap-1"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {!selectedOrder ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Select an order on the left to generate a bill or record payment.
                </p>
              ) : (
                <div className="space-y-4 text-sm">
                  <div className="text-center text-xs text-gray-600">
                    <p className="font-display text-base font-bold text-secondary">
                      {RESTAURANT_NAME}
                    </p>
                    <p>{RESTAURANT_ADDRESS}</p>
                    <p>{RESTAURANT_PHONE}</p>
                    {invoiceNumber && (
                      <p className="mt-1 font-semibold text-primary">Invoice: {invoiceNumber}</p>
                    )}
                  </div>

                  <div className="border-y border-orange-100 py-2 text-xs">
                    <p>
                      <strong>Order:</strong> {selectedOrder.orderNumber} (
                      {selectedOrder.table
                        ? `Table ${selectedOrder.table.tableNumber}`
                        : "Takeaway"}
                      )
                    </p>
                    <p>{formatDateTime(selectedOrder.createdAt)}</p>
                  </div>

                  <ul className="space-y-1.5 text-xs">
                    {selectedOrder.items.map((i) => (
                      <li key={i.id} className="flex justify-between">
                        <span>
                          {i.quantity}x {i.menuItem.name}
                        </span>
                        <span>{formatINR(Number(i.unitPrice) * i.quantity)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="no-print grid grid-cols-2 gap-2 pt-2">
                    <div>
                      <label className="text-[11px] font-semibold text-gray-500">
                        Discount (₹)
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-gray-500">GST (%)</label>
                      <Input
                        type="number"
                        min={0}
                        max={30}
                        value={taxRate}
                        onChange={(e) => setTaxRate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1 border-t border-orange-100 pt-2 text-xs">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatINR(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span>-{formatINR(selectedOrder.discount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST</span>
                      <span>{formatINR(selectedOrder.tax)}</span>
                    </div>
                    <div className="flex justify-between font-display text-base font-bold text-secondary">
                      <span>Grand Total</span>
                      <span>{formatINR(selectedOrder.total)}</span>
                    </div>
                  </div>

                  <div className="no-print space-y-3 border-t border-orange-100 pt-3">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleGenerateInvoice}
                    >
                      Calculate & Generate Invoice
                    </Button>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">
                        Payment Method
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["CASH", "CARD", "UPI"] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setPaymentMethod(m)}
                            className={`rounded-lg border py-1.5 text-xs font-semibold ${
                              paymentMethod === m
                                ? "border-primary bg-orange-50 text-primary"
                                : "border-gray-200 text-gray-600"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Input
                      placeholder="Reference / UPI ID (optional)"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                    />

                    <Button className="w-full gap-2" onClick={handleRecordPayment}>
                      <CreditCard className="h-4 w-4" />
                      Record Payment ({formatINR(selectedOrder.total)})
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
