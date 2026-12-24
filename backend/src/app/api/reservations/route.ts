import { NextRequest } from "next/server";
import { reservationController } from "@/controllers/reservation.controller";

export async function GET() {
  return reservationController.listReservations();
}

export async function POST(req: NextRequest) {
  return reservationController.createReservation(req);
}
