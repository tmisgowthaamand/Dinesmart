"use client";

import React, { useEffect, useState } from "react";
import { Reservation, ReservationStatus } from "@/types";
import { reservationService } from "@/services/reservation.service";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function AdminReservationsPage() {
  const { toast } = useToast();
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const load = () => reservationService.getReservations().then(setReservations).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: ReservationStatus) => {
    try {
      await reservationService.updateReservation(id, { status });
      toast(`Reservation marked ${status}`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-secondary">Reservations</h1>

      <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Table</th>
              <th className="px-4 py-3">Party</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-50">
            {reservations.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-secondary">{r.customerName}</p>
                  <p className="text-xs text-gray-500">{r.customerPhone}</p>
                </td>
                <td className="px-4 py-3">Table {r.table?.tableNumber}</td>
                <td className="px-4 py-3">{r.guestCount} guests</td>
                <td className="px-4 py-3 text-xs text-gray-600">{formatDateTime(r.startTime)}</td>
                <td className="px-4 py-3 font-semibold text-primary">{r.status}</td>
                <td className="px-4 py-3 text-right">
                  {r.status === "CONFIRMED" && (
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(r.id, "COMPLETED")}
                      >
                        Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateStatus(r.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
