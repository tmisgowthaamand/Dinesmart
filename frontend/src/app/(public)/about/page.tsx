import Link from "next/link";
import { Award, Flame, HeartHandshake, CalendarCheck, UtensilsCrossed } from "lucide-react";
import { RESTAURANT_NAME } from "@/config/constants";
import { Button } from "@/components/ui/button";

const MILESTONES = [
  {
    year: "2019",
    title: "The First Kitchen in Teynampet, Chennai",
    description:
      "Opened our doors on Anna Salai with 6 tables, a family recipe book, and a promise to grind every spice blend fresh each morning.",
  },
  {
    year: "2021",
    title: "Clay-Oven Tandoor & Hyderabadi Dum",
    description:
      "Expanded our culinary team with master biryani and tandoor chefs, bringing slow-cooked dum biryanis and North Indian curries alongside South Indian classics.",
  },
  {
    year: "2024",
    title: "Smart QR Dining & Live Kitchen Pass",
    description:
      "Introduced DineSmart QR table ordering and a real-time Kitchen Display System so every dish arrives piping hot with zero wait-time friction.",
  },
  {
    year: "2026",
    title: "50+ Signature Dishes & Seamless Hospitality",
    description:
      "Serving thousands of happy diners across 10 QR-enabled tables, instant online reservations, and transparent GST billing.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Our Story & Heritage
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-secondary sm:text-4xl">
          About {RESTAURANT_NAME}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-gray-600">
          Founded in the heart of Chennai, {RESTAURANT_NAME} blends time-honoured South and North
          Indian culinary craft with thoughtful, modern hospitality. Every biryani is slow-cooked
          on dum, every dosa batter is fermented in-house, and every table is connected directly
          to our kitchen.
        </p>
      </div>

      {/* Pillars */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <Flame className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Authentic Spices
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Whole spices roasted and stone-ground fresh daily for vibrant aroma and balanced flavour.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <Award className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Chef-Led Kitchen
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Live kitchen display orchestration ensures every dish leaves the pass at peak freshness.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
          <HeartHandshake className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Warm Hospitality
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Transparent INR billing, instant table reservations, and attentive dine-in care.
          </p>
        </div>
      </div>

      {/* Professional Timeline */}
      <section className="mt-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Milestones
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
            Our Journey
          </h2>
        </div>

        <div className="relative space-y-6 border-l-2 border-orange-200 pl-6 sm:pl-8">
          {MILESTONES.map((item) => (
            <div key={item.year} className="relative">
              <span className="absolute -left-[33px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary bg-white sm:-left-[41px]">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                <span className="inline-block rounded-full bg-orange-50 px-3 py-0.5 text-xs font-bold text-primary">
                  {item.year}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-secondary">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl bg-secondary p-8 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold">Experience DineSmart Tonight</h2>
          <p className="mt-1 text-sm text-gray-300">
            Browse our 50-dish digital menu or reserve your table in seconds.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/menu">
            <Button className="gap-2 rounded-xl">
              <UtensilsCrossed className="h-4 w-4" />
              Explore Menu
            </Button>
          </Link>
          <Link href="/reservation">
            <Button
              variant="outline"
              className="gap-2 rounded-xl border-gray-600 bg-transparent text-white hover:bg-gray-800"
            >
              <CalendarCheck className="h-4 w-4 text-primary" />
              Book a Table
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
