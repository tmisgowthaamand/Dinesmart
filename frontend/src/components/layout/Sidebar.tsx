"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  ClipboardList,
  QrCode,
  CalendarClock,
  Users,
  BarChart3,
  ChefHat,
  Receipt,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

const adminNav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/menu", label: "Menu Items", icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/tables", label: "Tables & QR", icon: QrCode },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarClock },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reports", label: "Sales Reports", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <aside className="no-print flex w-full shrink-0 flex-col border-b border-gray-800 bg-secondary text-gray-200 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
      {/* Header / Mobile Top Bar */}
      <div className="flex h-16 items-center justify-between border-b border-gray-800 px-4 sm:px-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="DineSmart" className="h-8 w-8" />
          <div>
            <span className="font-display text-lg font-bold text-white">DineSmart</span>
            <span className="ml-1.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
              Admin
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 md:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="gap-1.5 text-xs text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 text-primary" />
            Sign Out
          </Button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg p-2 text-gray-300 hover:bg-gray-800 hover:text-white"
            aria-label="Toggle Admin Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        className={cn(
          "flex-1 flex-col gap-1 overflow-y-auto p-3",
          mobileOpen ? "flex" : "hidden md:flex"
        )}
      >
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-white shadow-sm"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="my-2 border-t border-gray-800" />

        <Link
          href="/kitchen"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          <ChefHat className="h-4 w-4 shrink-0 text-primary" />
          <span>Kitchen Display</span>
        </Link>
        <Link
          href="/pos"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          <Receipt className="h-4 w-4 shrink-0 text-primary" />
          <span>POS Billing</span>
        </Link>

        {/* Mobile-only Back link */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-gray-400 hover:bg-gray-800 hover:text-white md:hidden"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Customer Site</span>
        </Link>
      </nav>

      {/* Desktop Footer Actions */}
      <div className="hidden space-y-1.5 border-t border-gray-800 p-3 pb-6 md:block">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-gray-800 hover:text-red-200"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-gray-400 hover:bg-gray-800 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Customer Site</span>
        </Link>
      </div>
    </aside>
  );
}
