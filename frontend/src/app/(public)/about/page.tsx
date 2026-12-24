import { Award, Flame, HeartHandshake } from "lucide-react";
import { RESTAURANT_NAME } from "@/config/constants";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-secondary">About {RESTAURANT_NAME}</h1>
      <p className="mt-4 text-base leading-relaxed text-gray-600">
        Founded in Chennai, {RESTAURANT_NAME} brings together time-honored South and North Indian
        culinary traditions with modern digital hospitality. Every biryani is slow-cooked on dum,
        every dosa is fermented in-house, and every table is equipped with instant QR ordering so
        you spend more time enjoying great food.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
          <Flame className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Authentic Spices
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Whole spices roasted and ground fresh daily for vibrant aroma and balanced flavour.
          </p>
        </div>
        <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
          <Award className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Chef-Led Kitchen
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Live kitchen display orchestration ensures every dish leaves the pass piping hot.
          </p>
        </div>
        <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
          <HeartHandshake className="h-8 w-8 text-primary" />
          <h3 className="mt-3 font-display text-lg font-semibold text-secondary">
            Warm Hospitality
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Transparent billing, instant table reservations, and attentive dine-in service.
          </p>
        </div>
      </div>
    </div>
  );
}
