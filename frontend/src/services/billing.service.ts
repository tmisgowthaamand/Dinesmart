import { apiRequest } from "./api";
import { DashboardData, Invoice, Payment, PaymentMethod } from "@/types";

export const billingService = {
  generateInvoice(data: { orderId: string; discountAmount?: number; taxRate?: number }) {
    return apiRequest<Invoice & { order: any }>("/billing", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getPayments() {
    return apiRequest<Payment[]>("/payments");
  },

  recordPayment(data: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
    reference?: string;
  }) {
    return apiRequest<Payment>("/payments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getDashboard() {
    return apiRequest<DashboardData>("/dashboard");
  },

  getReports() {
    return apiRequest<{
      paymentsByMethod: { method: PaymentMethod; total: number; count: number }[];
      ordersByStatus: { status: string; count: number; total: number }[];
    }>("/reports");
  },
};
