"use client";

import React, { useState, Suspense } from "react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { ModerationRiskCard } from "@/components/admin/ModerationRiskCard";
import { ListingActionModal } from "@/components/admin/ListingActionModal";
import { ReportResolutionDrawer } from "@/components/admin/ReportResolutionDrawer";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

const INITIAL_FLAGGED_LISTINGS = [
  {
    id: "flg-1",
    listingType: "ITEM",
    title: "DJI Inspire 3 Cinema Drone Dual-Operator Package",
    city: "Colombo",
    pricing: { securityDepositAmount: 150000 },
    moderationMeta: {
      riskScore: 0.82,
      flaggedKeywords: ["Deposit > LKR 100,000 Anomaly"]
    }
  }
];

const INITIAL_REPORTS = [
  {
    id: "rep-1",
    targetType: "LISTING",
    targetId: "seed-svc-2",
    reasonCategory: "OFF_PLATFORM_PAYMENT_SOLICITATION",
    riskPriority: "HIGH",
    description: "Provider asked for LKR 2,000 cash advance outside Rently Escrow.",
    status: "OPEN"
  }
];

function AdminListingAndReportModerationContent() {
  const [flaggedListings, setFlaggedListings] = useState(INITIAL_FLAGGED_LISTINGS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [activeListing, setActiveListing] = useState(null);
  const [activeReport, setActiveReport] = useState(null);

  const handleModerateListing = async (id, payload) => {
    setFlaggedListings((prev) => prev.filter((l) => l.id !== id));
    try {
      await engagementAndAdminApi.moderateListing(id, payload);
    } catch {
      // Offline demo fallback
    }
  };

  const handleResolveReport = async (id, payload) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    try {
      await engagementAndAdminApi.resolveAdminReport(id, payload);
    } catch {
      // Offline demo fallback
    }
  };

  return (
    <AdminConsoleLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            Listing &amp; Abuse Report Moderation
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Review automated risk-scored listings and user-reported policy violations.
          </p>
        </div>

        {/* Section 1: Flagged Listings */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
            Listings Pending Moderation ({flaggedListings.length})
          </h2>
          {flaggedListings.length === 0 ? (
            <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-6 text-center text-xs text-[#616E6C]">
              No listings currently pending moderation.
            </div>
          ) : (
            flaggedListings.map((item) => (
              <ModerationRiskCard
                key={item.id}
                listing={item}
                onOpenActionModal={setActiveListing}
              />
            ))
          )}
        </section>

        {/* Section 2: User Abuse Reports */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
            User-Submitted Abuse &amp; Safety Reports ({reports.length})
          </h2>
          {reports.length === 0 ? (
            <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-6 text-center text-xs text-[#616E6C]">
              All abuse and safety reports have been resolved.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 bg-[#FADBD8] text-[#A62B2B] font-semibold">
                      {rep.riskPriority} — {rep.reasonCategory}
                    </span>
                    <p className="text-[#1F2928] pt-1">{rep.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveReport(rep)}
                    className="px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold shrink-0 transition-colors"
                  >
                    Investigate Report
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ListingActionModal
        listing={activeListing}
        isOpen={Boolean(activeListing)}
        onClose={() => setActiveListing(null)}
        onConfirmAction={handleModerateListing}
      />

      <ReportResolutionDrawer
        report={activeReport}
        isOpen={Boolean(activeReport)}
        onClose={() => setActiveReport(null)}
        onResolved={handleResolveReport}
      />
    </AdminConsoleLayout>
  );
}

export default function AdminListingAndReportModerationPage() {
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
      <AdminListingAndReportModerationContent />
    </Suspense>
  );
}
