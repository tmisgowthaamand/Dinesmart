import Link from "next/link";
import { MapPin, Phone, Clock, Mail } from "lucide-react";
import {
  OPENING_HOURS,
  RESTAURANT_ADDRESS,
  RESTAURANT_EMAIL,
  RESTAURANT_NAME,
  RESTAURANT_PHONE,
} from "@/config/constants";

export function Footer() {
  return (
    <footer className="no-print border-t border-orange-100 bg-secondary text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="DineSmart" className="h-8 w-8" />
            <span className="font-display text-lg font-bold text-white">DineSmart</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-gray-400">
            {RESTAURANT_NAME} — Authentic South & North Indian cuisine crafted fresh with QR
            table ordering and smart hospitality.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Explore
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/menu" className="hover:text-primary">Digital Menu</Link></li>
            <li><Link href="/reservation" className="hover:text-primary">Reserve a Table</Link></li>
            <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Opening Hours
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            {OPENING_HOURS.map((item) => (
              <li key={item.day} className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium text-white">{item.day}</p>
                  <p className="text-gray-400">{item.hours}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Contact Us
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{RESTAURANT_ADDRESS}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <span>{RESTAURANT_PHONE}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <span>{RESTAURANT_EMAIL}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} {RESTAURANT_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
