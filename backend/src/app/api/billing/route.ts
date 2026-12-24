import { NextRequest } from "next/server";
import { billingController } from "@/controllers/billing.controller";

export async function POST(req: NextRequest) {
  return billingController.generateInvoice(req);
}
