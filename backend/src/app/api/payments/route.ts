import { NextRequest } from "next/server";
import { billingController } from "@/controllers/billing.controller";

export async function GET() {
  return billingController.listPayments();
}

export async function POST(req: NextRequest) {
  return billingController.recordPayment(req);
}
