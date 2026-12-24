import { NextRequest } from "next/server";
import { reservationService } from "@/services/reservation.service";
import {
  createReservationSchema,
  updateReservationSchema,
} from "@/validations/reservation.schema";
import { getOptionalAuth, requireAuth } from "@/middleware/auth.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const reservationController = {
  async listReservations() {
    try {
      const user = await requireAuth();
      const reservations = await reservationService.listReservations(user);
      return ok(reservations, "Reservations retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async createReservation(req: NextRequest) {
    try {
      const user = await getOptionalAuth();
      const body = await req.json();
      const parsed = createReservationSchema.parse(body);
      const reservation = await reservationService.createReservation(parsed, user?.id ?? null);
      return created(reservation, "Table reserved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async updateReservation(req: NextRequest, id: string) {
    try {
      const user = await requireAuth();
      const body = await req.json();
      const parsed = updateReservationSchema.parse(body);
      const reservation = await reservationService.updateReservation(id, parsed, user);
      return ok(reservation, "Reservation updated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
