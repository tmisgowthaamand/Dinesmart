"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Users, CheckCircle2 } from "lucide-react";
import { RestaurantTable, Reservation } from "@/types";
import { tableService } from "@/services/table.service";
import { reservationService } from "@/services/reservation.service";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { formatDateTime } from "@/lib/utils";

export default function ReservationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [myReservations, setMyReservations] = useState<Reservation[]>([]);
  const [tableId, setTableId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [startTime, setStartTime] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  useEffect(() => {
    tableService.getTables().then((data) => {
      setTables(data);
      if (data.length > 0) setTableId(data[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      reservationService.getReservations().then(setMyReservations).catch(() => {});
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await reservationService.createReservation({
        tableId,
        customerName,
        customerPhone,
        customerEmail,
        startTime,
        guestCount: Number(guestCount),
        notes,
      });
      setConfirmed(res);
      toast("Table reserved successfully!");
      if (user) {
        const list = await reservationService.getReservations();
        setMyReservations(list);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not book table", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await reservationService.updateReservation(id, { status: "CANCELLED" });
      toast("Reservation cancelled");
      const list = await reservationService.getReservations();
      setMyReservations(list);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to cancel", "error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-secondary">Reserve a Table</h1>
        <p className="mt-1 text-sm text-gray-600">
          Choose your date, time, party size, and preferred table with instant conflict checking.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            {confirmed && (
              <div className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Reservation Confirmed!</p>
                  <p className="text-xs">
                    Table {confirmed.table?.tableNumber} on {formatDateTime(confirmed.startTime)} for {confirmed.guestCount} guests.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Date & Time</label>
                  <Input
                    type="datetime-local"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Guests</label>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Select Table</label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:border-primary focus:outline-none"
                >
                  {tables
                    .filter((t) => t.capacity >= guestCount)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        Table {t.tableNumber} (Seats {t.capacity}) — {t.status}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Full Name</label>
                  <Input
                    required
                    placeholder="Your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">Phone Number</label>
                  <Input
                    required
                    placeholder="+91 98400 00000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Email (Optional)</label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Special Requests</label>
                <Input
                  placeholder="Birthday, high chair, window seat..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Booking..." : "Confirm Reservation"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                {user ? "Your Reservations" : "Table Availability"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user ? (
                myReservations.length === 0 ? (
                  <p className="text-sm text-gray-500">You have no reservations yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myReservations.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-lg border border-orange-100 p-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-secondary">
                            Table {r.table?.tableNumber} · {r.guestCount} Guests
                          </p>
                          <p className="text-xs text-gray-500">{formatDateTime(r.startTime)}</p>
                          <span className="mt-1 inline-block rounded bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-primary">
                            {r.status}
                          </span>
                        </div>
                        {r.status === "CONFIRMED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancel(r.id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {tables.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-orange-100 p-3 text-xs"
                    >
                      <p className="font-semibold text-secondary">Table {t.tableNumber}</p>
                      <p className="text-gray-500">Capacity: {t.capacity}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
