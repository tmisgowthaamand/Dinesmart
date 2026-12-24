import { Prisma, ReservationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const reservationRepository = {
  findMany(where: Prisma.ReservationWhereInput) {
    return prisma.reservation.findMany({
      where,
      include: {
        table: { select: { id: true, tableNumber: true, capacity: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startTime: "asc" },
    });
  },

  findById(id: string) {
    return prisma.reservation.findUnique({
      where: { id },
      include: {
        table: { select: { id: true, tableNumber: true, capacity: true } },
      },
    });
  },

  findConflicting(tableId: string, startTime: Date, endTime: Date) {
    return prisma.reservation.findFirst({
      where: {
        tableId,
        status: ReservationStatus.CONFIRMED,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
  },

  update(id: string, data: Prisma.ReservationUpdateInput) {
    return prisma.reservation.update({
      where: { id },
      data,
      include: {
        table: { select: { id: true, tableNumber: true, capacity: true } },
      },
    });
  },
};
