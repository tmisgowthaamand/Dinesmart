"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  QrCode,
  Clock,
  ShieldCheck,
  UtensilsCrossed,
  Star,
  CalendarCheck,
} from "lucide-react";
import { Hero } from "@/components/restaurant/Hero";
import { FoodCard } from "@/components/restaurant/FoodCard";
import { Category, MenuItem } from "@/types";
import { menuService } from "@/services/menu.service";
import { Button } from "@/components/ui/button";

const SPECIAL_COMBOS = [
  {
    badge: "Lunch Favourite",
    title: "Hyderabadi Dum Biryani Feast",
    description: "Chicken or Paneer Dum Biryani paired with mirchi ka salan, raita, and chilled Fresh Lime Soda.",
    price: "₹349",
  },
  {
    badge: "Morning Classic",
    title: "Ghee Roast Dosa & Filter Coffee",
    description: "Crisp paper-thin ghee roast dosa with piping hot sambar, 3 chutneys, and brass-davara filter coffee.",
    price: "₹189",
  },
  {
    badge: "Family Dinner",
    title: "Tandoor & Curry Platter",
    description: "Paneer Butter Masala or Butter Chicken with 2 Butter Naans, Jeera Rice, and warm Gulab Jamun.",
    price: "₹599",
  },
];

const GUEST_STORIES = [
  {
    quote:
      "Scanning the QR at Table 4 and getting our Masala Dosa and Filter Coffee piping hot in 12 minutes felt effortless.",
    author: "Meenakshi Sundaram",
    tag: "Weekend Dine-In · Chennai",
  },
  {
    quote:
      "The Mutton Biryani has authentic seeraga samba aroma, and splitting the bill at the POS counter was super quick.",
    author: "Rahul Deshmukh",
    tag: "Family Dinner · Table 7",
  },
  {
    quote:
      "Reserved a table online for our anniversary — zero waiting, warm hospitality, and the Rasmalai was unforgettable.",
    author: "Divya & Karthik",
    tag: "Online Reservation Guest",
  },
];

export default function HomePage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      menuService.getMenuItems({ availableOnly: true }).catch(() => []),
      menuService.getCategories().catch(() => []),
    ])
      .then(([menuData, catData]) => {
        setItems(menuData.slice(0, 9));
        setCategories(catData);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Hero />

      {/* Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Curated Chapters
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
              Explore Our Categories
            </h2>
          </div>
          <Link href="/menu">
            <Button variant="ghost" className="gap-1">
              Full Menu <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/menu?categoryId=${cat.id}`}
              className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-secondary">
                  {cat.name}
                </h3>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {cat._count?.menuItems ?? 0} dishes
                </span>
              </div>
              {cat.description && (
                <p className="mt-2 text-xs leading-relaxed text-gray-600">{cat.description}</p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Guest Favourites
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
              Popular Dishes
            </h2>
          </div>
          <Link href="/menu">
            <Button size="sm" className="rounded-xl">View All 50+ Dishes</Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-orange-100/60" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center">
            <p className="text-sm text-gray-600">
              Connect your PostgreSQL database and run <code className="font-mono">npx prisma db seed</code> to load our 50 signature dishes.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Chef's Specials & Combo Offers */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Chef&apos;s Recommendations
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
              Today&apos;s Special Combos
            </h2>
          </div>
          <Link href="/menu">
            <Button variant="outline" size="sm" className="rounded-xl">
              Order Combo
            </Button>
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {SPECIAL_COMBOS.map((combo) => (
            <Link
              key={combo.title}
              href="/menu"
              className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold text-primary">
                    {combo.badge}
                  </span>
                  <UtensilsCrossed className="h-4 w-4 text-primary" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-secondary">
                  {combo.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  {combo.description}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-orange-50 pt-3">
                <span className="font-display text-lg font-bold text-primary">
                  {combo.price}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                  Explore Menu <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Human Touch Hospitality Features */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <QrCode className="h-8 w-8 text-primary" />
            <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
              Scan & Order at Your Table
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Scan the QR code at your table to browse the live INR menu and send orders straight to our kitchen.
            </p>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <Sparkles className="h-8 w-8 text-primary" />
            <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
              Crafted with Fresh Spices
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Every biryani, dosa, and curry is cooked to order with whole roasted spices and zero shortcuts.
            </p>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-primary">
              <Clock className="h-7 w-7" />
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
              Instant Table Reservations
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Reserve your favourite table in advance with live availability and zero double-booking.
            </p>
          </div>
        </div>
      </section>

      {/* Guest Stories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            From Our Tables
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
            Loved by Our Guests
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {GUEST_STORIES.map((story) => (
            <div
              key={story.author}
              className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
              <div className="flex gap-1 text-primary">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="h-4 w-4 fill-primary" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">
                &ldquo;{story.quote}&rdquo;
              </p>
              <div className="mt-4 border-t border-orange-50 pt-3">
                <p className="font-display text-sm font-bold text-secondary">{story.author}</p>
                <p className="text-xs text-gray-500">{story.tag}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reservation CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-secondary p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
              Dine-In · Takeaway · QR Table Ordering
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              Planning a Family Dinner or Lunch?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-gray-300">
              Book your preferred table in seconds or browse all 50+ freshly cooked Indian dishes right now.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/reservation">
              <Button size="lg" className="gap-2 rounded-xl">
                <CalendarCheck className="h-4 w-4" />
                Reserve a Table
              </Button>
            </Link>
            <Link href="/menu">
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl border-gray-600 bg-transparent text-white hover:bg-gray-800"
              >
                Browse Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
