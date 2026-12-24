export type Role = "ADMIN" | "KITCHEN" | "CASHIER" | "CUSTOMER";

export type TableStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED";

export type ReservationStatus = "CONFIRMED" | "CANCELLED" | "COMPLETED";

export type OrderType = "DINE_IN" | "TAKEAWAY" | "QR_DINE_IN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethod = "CASH" | "CARD" | "UPI";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  createdAt?: string;
  _count?: {
    orders: number;
    reservations: number;
  };
}

export interface Category {
  id: string;
  name: string;
  description?: string | null;
  sortOrder: number;
  _count?: {
    menuItems: number;
  };
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number | string;
  image: string;
  isVeg: boolean;
  isAvailable: boolean;
  category?: {
    id: string;
    name: string;
  };
}

export interface RestaurantTable {
  id: string;
  tableNumber: number;
  capacity: number;
  qrToken: string;
  status: TableStatus;
  qrUrl?: string;
  qrDataUrl?: string;
}

export interface Reservation {
  id: string;
  userId?: string | null;
  tableId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  startTime: string;
  endTime: string;
  guestCount: number;
  status: ReservationStatus;
  notes?: string | null;
  table?: {
    id: string;
    tableNumber: number;
    capacity: number;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  unitPrice: number | string;
  notes?: string | null;
  menuItem: {
    id: string;
    name: string;
    image: string;
    isVeg: boolean;
  };
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number | string;
  method: PaymentMethod;
  status: "PENDING" | "PAID" | "REFUNDED";
  reference?: string | null;
  createdAt: string;
  order?: {
    id: string;
    orderNumber: string;
    total: number | string;
    table?: { tableNumber: number } | null;
  };
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  subtotal: number | string;
  tax: number | string;
  discount: number | string;
  total: number | string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string | null;
  tableId?: string | null;
  orderType: OrderType;
  status: OrderStatus;
  subtotal: number | string;
  tax: number | string;
  discount: number | string;
  total: number | string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  table?: {
    id: string;
    tableNumber: number;
    capacity?: number;
  } | null;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  } | null;
  items: OrderItem[];
  payments?: Payment[];
  invoice?: Invoice | null;
}

export interface DashboardData {
  metrics: {
    totalRevenue: number;
    todayRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    availableTables: number;
    occupiedTables: number;
    totalCustomers: number;
    upcomingReservations: number;
  };
  salesChart: { date: string; revenue: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    total: number | string;
    createdAt: string;
    table?: { tableNumber: number } | null;
    user?: { name: string } | null;
    _count: { items: number };
  }[];
  popularDishes: {
    menuItemId: string;
    name: string;
    price: number;
    isVeg: boolean;
    quantitySold: number;
  }[];
}

export interface CartEntry {
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}
