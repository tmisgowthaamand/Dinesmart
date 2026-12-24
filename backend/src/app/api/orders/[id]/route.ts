import { NextRequest } from "next/server";
import { orderController } from "@/controllers/order.controller";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return orderController.getOrder(id);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return orderController.updateStatus(req, id);
}
