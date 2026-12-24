"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Printer } from "lucide-react";
import { RestaurantTable, TableStatus } from "@/types";
import { tableService } from "@/services/table.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function AdminTablesPage() {
  const { toast } = useToast();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("4");

  const load = () => tableService.getTables().then(setTables).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await tableService.createTable({
        tableNumber: Number(tableNumber),
        capacity: Number(capacity),
      });
      setTableNumber("");
      toast("Table added with QR code");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to create table", "error");
    }
  };

  const updateStatus = async (id: string, status: TableStatus) => {
    try {
      await tableService.updateTable(id, { status });
      toast("Table status updated");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-secondary">Tables & QR Codes</h1>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print gap-1.5">
          <Printer className="h-4 w-4" />
          Print QR Sheet
        </Button>
      </div>

      <Card className="no-print">
        <CardHeader>
          <CardTitle>Add Restaurant Table</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
            <Input
              required
              type="number"
              min={1}
              placeholder="Table Number"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              className="max-w-[160px]"
            />
            <Input
              required
              type="number"
              min={1}
              max={24}
              placeholder="Capacity"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="max-w-[140px]"
            />
            <Button type="submit">Create Table</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tables.map((t) => (
          <Card key={t.id}>
            <CardContent className="flex flex-col items-center p-5 text-center">
              <div className="flex w-full items-center justify-between">
                <h3 className="font-display text-lg font-bold text-secondary">
                  Table {t.tableNumber}
                </h3>
                <span className="text-xs font-medium text-gray-500">{t.capacity} Seats</span>
              </div>

              {t.qrDataUrl && (
                <img
                  src={t.qrDataUrl}
                  alt={`Table ${t.tableNumber} QR`}
                  className="my-4 h-40 w-40 rounded-lg border border-orange-100 p-1"
                />
              )}

              <div className="no-print flex w-full flex-col gap-2">
                <select
                  value={t.status}
                  onChange={(e) => updateStatus(t.id, e.target.value as TableStatus)}
                  className="h-9 rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="RESERVED">RESERVED</option>
                </select>

                <div className="flex gap-2">
                  {t.qrDataUrl && (
                    <a
                      href={t.qrDataUrl}
                      download={`dinesmart-table-${t.tableNumber}.png`}
                      className="flex-1"
                    >
                      <Button variant="outline" size="sm" className="w-full gap-1.5">
                        <Download className="h-3.5 w-3.5" />
                        Download QR
                      </Button>
                    </a>
                  )}
                  <Link href={`/table/${t.qrToken}`} className="flex-1">
                    <Button size="sm" className="w-full">
                      Test Link
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
