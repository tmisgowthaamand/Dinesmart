import { billingController } from "@/controllers/billing.controller";

export async function GET() {
  return billingController.getDashboard();
}
