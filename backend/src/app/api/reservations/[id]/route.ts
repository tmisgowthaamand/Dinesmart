import { NextRequest } from "next/server";
import { reservationController } from "@/controllers/reservation.controller";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return reservationController.updateReservation(req, id);
}
