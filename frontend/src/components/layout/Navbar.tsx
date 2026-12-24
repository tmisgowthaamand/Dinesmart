"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  User as UserIcon,
  LogOut,
  ChefHat,
  LayoutDashboard,
  Receipt,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/reservation", label: "Reservations" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { itemCount, tableNumber } = useCart();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-orange-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="DineSmart" className="h-9 w-9" />
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-secondary">
              Dine<span className="text-primary">Smart</span>
            </span>
            {tableNumber && (
              <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-primary-700">
                Table {tableNumber}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href ? "text-primary font-semibold" : "text-gray-600"
              )}
            >
              {link.label}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-primary"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
          {(user?.role === "KITCHEN" || user?.role === "ADMIN") && (
            <Link
              href="/kitchen"
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-primary"
            >
              <ChefHat className="h-4 w-4" />
              Kitchen
            </Link>
          )}
          {(user?.role === "CASHIER" || user?.role === "ADMIN") && (
            <Link
              href="/pos"
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:text-primary"
            >
              <Receipt className="h-4 w-4" />
              POS
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/cart" className="relative">
            <Button variant="outline" size="sm" className="gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" />
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/orders">
                <Button variant="ghost" size="sm">
                  My Orders
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <UserIcon className="h-4 w-4" />
                  <span className="max-w-[100px] truncate">{user.name.split(" ")[0]}</span>
                </Button>
              </Link>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Sign out">
                <LogOut className="h-4 w-4 text-gray-500" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <Link href="/cart" className="relative p-2 text-secondary">
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="rounded-lg p-2 text-secondary hover:bg-orange-50"
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="border-t border-orange-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {publicLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-secondary hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link href="/admin/dashboard" onClick={() => setOpen(false)} className="text-sm font-semibold text-primary">
                Admin Dashboard
              </Link>
            )}
            {(user?.role === "KITCHEN" || user?.role === "ADMIN") && (
              <Link href="/kitchen" onClick={() => setOpen(false)} className="text-sm font-semibold text-primary">
                Kitchen Display
              </Link>
            )}
            {(user?.role === "CASHIER" || user?.role === "ADMIN") && (
              <Link href="/pos" onClick={() => setOpen(false)} className="text-sm font-semibold text-primary">
                POS Billing
              </Link>
            )}
            <hr className="border-orange-100" />
            {user ? (
              <>
                <Link href="/orders" onClick={() => setOpen(false)} className="text-sm font-medium">
                  My Orders
                </Link>
                <Link href="/profile" onClick={() => setOpen(false)} className="text-sm font-medium">
                  Profile ({user.name})
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="flex-1">
                  <Button size="sm" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
