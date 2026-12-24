import { apiRequest } from "./api";
import { Reservation, ReservationStatus } from "@/types";

export const reservationService = {
  getReservations() {
    return apiRequest<Reservation[]>("/reservations");
  },

  createReservation(data: {
    tableId: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    startTime: string;
    durationMinutes?: number;
    guestCount: number;
    notes?: string;
  }) {
    return apiRequest<Reservation>("/reservations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateReservation(id: string, data: { status?: ReservationStatus; notes?: string }) {
    return apiRequest<Reservation>(`/reservations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};
