"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartEntry, MenuItem } from "@/types";
import { DEFAULT_TAX_RATE } from "@/config/constants";
import { useAuth } from "./AuthContext";

interface CartContextValue {
  items: CartEntry[];
  qrToken: string | null;
  tableNumber: number | null;
  setTableSession: (qrToken: string | null, tableNumber: number | null) => void;
  addItem: (menuItem: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateNotes: (menuItemId: string, notes: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartEntry[]>([]);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user && !qrToken) {
      setItems([]);
    }
  }, [user, authLoading, qrToken]);

  const setTableSession = (token: string | null, tableNum: number | null) => {
    setQrToken(token);
    setTableNumber(tableNum);
  };

  const addItem = (menuItem: MenuItem, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((e) => e.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((e) =>
          e.menuItem.id === menuItem.id ? { ...e, quantity: e.quantity + quantity } : e
        );
      }
      return [...prev, { menuItem, quantity }];
    });
  };

  const removeItem = (menuItemId: string) => {
    setItems((prev) => prev.filter((e) => e.menuItem.id !== menuItemId));
  };

  const updateQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(menuItemId);
      return;
    }
    setItems((prev) =>
      prev.map((e) => (e.menuItem.id === menuItemId ? { ...e, quantity } : e))
    );
  };

  const updateNotes = (menuItemId: string, notes: string) => {
    setItems((prev) =>
      prev.map((e) => (e.menuItem.id === menuItemId ? { ...e, notes } : e))
    );
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, e) => sum + e.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, e) => sum + Number(e.menuItem.price) * e.quantity, 0).toFixed(2)
  );
  const tax = Number(((subtotal * DEFAULT_TAX_RATE) / 100).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        items,
        qrToken,
        tableNumber,
        setTableSession,
        addItem,
        removeItem,
        updateQuantity,
        updateNotes,
        clearCart,
        itemCount,
        subtotal,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCartContext must be used inside CartProvider");
  return ctx;
}
