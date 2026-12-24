"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, QrCode, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmoothImage } from "@/components/ui/smooth-image";

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/menu?search=${encodeURIComponent(trimmed)}` : "/menu");
  };

  return (
    <section className="relative overflow-hidden bg-secondary text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3.5 py-1 text-xs font-semibold text-orange-300">
            <QrCode className="h-3.5 w-3.5" />
            Handcrafted Indian Kitchen · Smart QR Dining
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Authentic Indian Cuisine,{" "}
            <span className="italic text-primary">Served with Warmth.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-300">
            From slow-cooked Hyderabadi Dum Biryani and crisp Ghee Roast Dosa to effortless QR
            table ordering and instant reservations — crafted for every table.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex max-w-lg gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Craving Biryani, Dosa, Paneer, or Filter Coffee?"
                className="h-11 rounded-xl border-gray-700 bg-white/95 pl-10 text-secondary placeholder:text-gray-500"
              />
            </div>
            <Button type="submit" size="lg" className="rounded-xl px-5">
              Search
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/menu">
              <Button size="lg" className="gap-2 rounded-xl">
                Explore 50-Dish Menu
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/reservation">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 rounded-xl border-gray-600 bg-transparent text-white hover:bg-gray-800"
              >
                <CalendarCheck className="h-4 w-4 text-primary" />
                Book a Table
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex items-center gap-8 border-t border-gray-800 pt-6 text-xs text-gray-400">
            <div>
              <p className="font-display text-xl font-bold text-white">50+</p>
              <p>Signature Dishes</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white">₹45+</p>
              <p>Freshly Prepared</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white">15 min</p>
              <p>Avg. Kitchen Prep</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="h-[260px] w-full overflow-hidden rounded-3xl border border-gray-700 shadow-2xl sm:h-[380px] lg:h-[420px]">
            <SmoothImage
              src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=720&q=70"
              alt="DineSmart Indian Feast"
              widthHint={720}
              qualityHint={70}
              priority
            />
          </div>
          <div className="absolute -bottom-4 -left-4 hidden rounded-2xl border border-orange-100 bg-white p-4 text-secondary shadow-xl sm:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              From Our Chennai Kitchen
            </p>
            <p className="mt-0.5 font-display text-sm font-bold">
              Complimentary Filter Coffee on Dine-In Combos
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
