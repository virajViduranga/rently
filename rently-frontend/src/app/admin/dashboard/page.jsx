"use client";

import React, { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { AdminKpiGrid } from "@/components/admin/AdminKpiGrid";
import { QuickQueueCards } from "@/components/admin/QuickQueueCards";
import { StuckBookingsAlertTable } from "@/components/admin/StuckBookingsAlertTable";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";

const FALLBACK_STUCK_BOOKINGS = [
  {
    id: "bk-overdue-901",
    bookingNumber: "BK-20261117-9041",
    status: "OVERDUE",
    listingSnapshot: {
      title: "Karcher K4 Full Control High-Pressure Washer (130 Bar)"
    },
    schedule: {
      requestedEndAt: "2026-11-18T08:00:00Z"
    },
    pricingSnapshot: {
      currency: "LKR",
      latePenaltyTotal: 1200
    }
  }
];

function AdminDashboardContent() {
  const { data: dashboard } = useQuery({
    queryKey: queryKeys.adminDashboard,
    queryFn: () => engagementAndAdminApi.getAdminDashboard()
  });

  const stuckList =
    dashboard?.stuckOrOverdueBookingsAlert?.length > 0
      ? dashboard.stuckOrOverdueBookingsAlert
      : FALLBACK_STUCK_BOOKINGS;

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            Platform Operations &amp; Trust Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Monitor live verification queues, flagged listings, frozen escrow disputes, and overdue rentals.
          </p>
        </div>

        <AdminKpiGrid stats={dashboard} />

        <QuickQueueCards />

        <StuckBookingsAlertTable stuckBookings={stuckList} />
      </div>
    </AdminConsoleLayout>
  );
}

export default function AdminOperationsDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-6">
          <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 max-w-md w-full space-y-4">
            <div className="h-4 w-1/3 bg-[#EDE8DF] animate-pulse" />
            <div className="h-6 w-2/3 bg-[#EDE8DF] animate-pulse" />
            <div className="h-32 w-full bg-[#EDE8DF] animate-pulse" />
          </div>
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
