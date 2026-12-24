"use client";

import React, { useEffect, useState } from "react";
import { billingService } from "@/services/billing.service";
import { formatINR } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminReportsPage() {
  const [report, setReport] = useState<{
    paymentsByMethod: { method: string; total: number; count: number }[];
    ordersByStatus: { status: string; count: number; total: number }[];
  } | null>(null);

  useEffect(() => {
    billingService.getReports().then(setReport).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-secondary">Sales Reports</h1>

      {!report ? (
        <p className="text-sm text-gray-500">Loading reports...</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.paymentsByMethod.length === 0 ? (
                <p className="text-sm text-gray-500">No payments recorded yet.</p>
              ) : (
                report.paymentsByMethod.map((p) => (
                  <div
                    key={p.method}
                    className="flex items-center justify-between border-b border-orange-50 pb-2 text-sm"
                  >
                    <span className="font-semibold text-secondary">
                      {p.method} ({p.count} txns)
                    </span>
                    <span className="font-bold text-primary">{formatINR(p.total)}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Orders by Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.ordersByStatus.map((o) => (
                <div
                  key={o.status}
                  className="flex items-center justify-between border-b border-orange-50 pb-2 text-sm"
                >
                  <span className="font-semibold text-secondary">
                    {o.status} ({o.count})
                  </span>
                  <span className="font-bold text-secondary">{formatINR(o.total)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
