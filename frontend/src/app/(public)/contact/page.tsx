import { MapPin, Phone, Mail, Clock } from "lucide-react";
import {
  OPENING_HOURS,
  RESTAURANT_ADDRESS,
  RESTAURANT_EMAIL,
  RESTAURANT_NAME,
  RESTAURANT_PHONE,
} from "@/config/constants";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-secondary">Contact Us</h1>
      <p className="mt-2 text-sm text-gray-600">
        Visit {RESTAURANT_NAME} for dine-in, takeaway, or private family celebrations.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold text-secondary">Address</h3>
              <p className="text-sm text-gray-600">{RESTAURANT_ADDRESS}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold text-secondary">Phone</h3>
              <p className="text-sm text-gray-600">{RESTAURANT_PHONE}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h3 className="font-semibold text-secondary">Email</h3>
              <p className="text-sm text-gray-600">{RESTAURANT_EMAIL}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="font-display text-lg font-semibold text-secondary">Opening Hours</h3>
          </div>
          <div className="mt-4 space-y-3">
            {OPENING_HOURS.map((item) => (
              <div key={item.day} className="flex items-center justify-between border-b border-orange-50 pb-2 text-sm">
                <span className="font-medium text-secondary">{item.day}</span>
                <span className="text-gray-600">{item.hours}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
