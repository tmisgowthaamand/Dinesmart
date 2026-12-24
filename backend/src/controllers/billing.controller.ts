import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { billingService } from "@/services/billing.service";
import { paymentService } from "@/services/payment.service";
import { dashboardService } from "@/services/dashboard.service";
import { generateBillingSchema, recordPaymentSchema } from "@/validations/order.schema";
import { requireRoles } from "@/middleware/role.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const billingController = {
  async generateInvoice(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN, Role.CASHIER);
      const body = await req.json();
      const parsed = generateBillingSchema.parse(body);
      const invoice = await billingService.generateInvoice(parsed);
      return ok(invoice, "Invoice generated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async listPayments() {
    try {
      await requireRoles(Role.ADMIN, Role.CASHIER);
      const payments = await paymentService.listPayments();
      return ok(payments, "Payments retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async recordPayment(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN, Role.CASHIER);
      const body = await req.json();
      const parsed = recordPaymentSchema.parse(body);
      const payment = await paymentService.recordPayment(parsed);
      return created(payment, "Payment recorded successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async getDashboard() {
    try {
      await requireRoles(Role.ADMIN);
      const data = await dashboardService.getAdminDashboard();
      return ok(data, "Dashboard metrics retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async getReports() {
    try {
      await requireRoles(Role.ADMIN, Role.CASHIER);
      const data = await dashboardService.getSalesReport();
      return ok(data, "Sales reports retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
