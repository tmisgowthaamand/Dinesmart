import { Prisma, ReservationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { reservationRepository } from "@/repositories/reservation.repository";
import { isStaffRole } from "@/lib/permissions";
import { AuthenticatedUser } from "@/middleware/auth.middleware";
import { AppError, ConflictError, ForbiddenError, NotFoundError } from "@/utils/errors";

export const reservationService = {
  async listReservations(user: AuthenticatedUser) {
    const where: Prisma.ReservationWhereInput = isStaffRole(user.role)
      ? {}
      : { userId: user.id };
    return reservationRepository.findMany(where);
  },

  async createReservation(
    input: {
      tableId: string;
      customerName: string;
      customerPhone: string;
      customerEmail?: string;
      startTime: string;
      durationMinutes: number;
      guestCount: number;
      notes?: string | null;
    },
    userId?: string | null
  ) {
    const start = new Date(input.startTime);
    if (Number.isNaN(start.getTime())) {
      throw new AppError("Invalid reservation start time", 400);
    }
    const end = new Date(start.getTime() + input.durationMinutes * 60 * 1000);

    // Concurrency-safe conflict check inside serializable/atomic transaction
    return prisma.$transaction(async (tx) => {
      const table = await tx.restaurantTable.findUnique({
        where: { id: input.tableId },
      });
      if (!table) throw new NotFoundError("Selected table not found");
      if (input.guestCount > table.capacity) {
        throw new AppError(
          `Table ${table.tableNumber} accommodates up to ${table.capacity} guests`,
          400
        );
      }

      const conflict = await tx.reservation.findFirst({
        where: {
          tableId: input.tableId,
          status: ReservationStatus.CONFIRMED,
          startTime: { lt: end },
          endTime: { gt: start },
        },
      });

      if (conflict) {
        throw new ConflictError(
          `Table ${table.tableNumber} is already reserved during the selected time slot`
        );
      }

      return tx.reservation.create({
        data: {
          userId: userId ?? null,
          tableId: input.tableId,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail || null,
          startTime: start,
          endTime: end,
          guestCount: input.guestCount,
          notes: input.notes || null,
        },
        include: {
          table: { select: { id: true, tableNumber: true, capacity: true } },
        },
      });
    });
  },

  async updateReservation(
    id: string,
    data: { status?: ReservationStatus; notes?: string | null },
    user: AuthenticatedUser
  ) {
    const existing = await reservationRepository.findById(id);
    if (!existing) throw new NotFoundError("Reservation not found");

    if (!isStaffRole(user.role) && existing.userId !== user.id) {
      throw new ForbiddenError("You can only modify your own reservations");
    }

    return reservationRepository.update(id, data);
  },
};
