export const APP_NAME = "DineSmart";
export const RESTAURANT_NAME = "DineSmart Spice Kitchen";
export const RESTAURANT_ADDRESS = "42 Anna Salai, Teynampet, Chennai, Tamil Nadu 600018";
export const RESTAURANT_PHONE = "+91 44 2432 8899";
export const RESTAURANT_EMAIL = "hello@dinesmart.in";
export const DEFAULT_TAX_RATE = 5;
export const CURRENCY_SYMBOL = "₹";

export const OPENING_HOURS = [
  { day: "Monday – Friday", hours: "11:00 AM – 11:00 PM" },
  { day: "Saturday – Sunday", hours: "10:30 AM – 11:30 PM" },
];

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PREPARING: "bg-orange-100 text-orange-800 border-orange-200",
  READY: "bg-emerald-100 text-emerald-800 border-emerald-200",
  SERVED: "bg-teal-100 text-teal-800 border-teal-200",
  COMPLETED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};
