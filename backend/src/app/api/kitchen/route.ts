import { orderController } from "@/controllers/order.controller";

export async function GET() {
  return orderController.getKitchenQueue();
}
