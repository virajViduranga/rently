"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Scale } from "lucide-react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";

const FALLBACK_DISPUTES = [
  {
    id: "dsp-seed-1",
    disputeNumber: "DSP-2026-0041",
    bookingId: "bk-seed-101",
    raisedByUserId: "provider-1",
    raisedByRole: "PROVIDER",
    counterpartyUserId: "customer-1",
    disputeCategory: "ITEM_DAMAGED_BY_CUSTOMER",
    disputedAmount: 3500,
    status: "AWAITING_ADDITIONAL_PROOF_24H",
    createdAt: "2026-11-18T09:30:00Z",
    description: "Provider claimed secondary 18V battery casing was cracked upon return."
  },
  {
    id: "dsp-seed-2",
    disputeNumber: "DSP-2026-0039",
    bookingId: "bk-seed-104",
    raisedByUserId: "customer-2",
    raisedByRole: "CUSTOMER",
    counterpartyUserId: "provider-3",
    disputeCategory: "SERVICE_INCOMPLETE_OR_POOR_QUALITY",
    disputedAmount: 4000,
    status: "UNDER_MODERATOR_REVIEW",
    createdAt: "2026-11-17T15:10:00Z",
    description: "Branch trimming left roof debris uncleaned; disputed remaining escrow fee."
  }
];

function AdminDisputesQueueContent() {
  const [filter, setFilter] = useState("ALL");
  const [disputes] = useState(FALLBACK_DISPUTES);

  const filteredDisputes = disputes.filter((d) => {
    if (filter === "AWAITING_PROOF") return d.status === "AWAITING_ADDITIONAL_PROOF_24H";
    if (filter === "UNDER_REVIEW") return d.status === "UNDER_MODERATOR_REVIEW";
    if (filter === "RESOLVED") return d.status === "RESOLVED";
    return true;
  });

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
              Dispute Resolution &amp; Escrow Split Queue
            </h1>
            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
              Review active booking disputes, inspect side-by-side evidence, and execute granular escrow settlements.
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-[#DFD9CE] pb-2 text-xs">
          {[
            { key: "ALL", label: `All Disputes (${disputes.length})` },
            {
              key: "AWAITING_PROOF",
              label: "Awaiting 24h Proof"
            },
            {
              key: "UNDER_REVIEW",
              label: "Under Moderator Review"
            },
            { key: "RESOLVED", label: "Resolved" }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 font-semibold transition-colors ${
                filter === tab.key
                  ? "bg-[#134E4A] text-[#F7F4EF]"
                  : "bg-[#F7F4EF] text-[#616E6C] hover:text-[#1F2928] hover:bg-[#EDE8DF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dispute Cards */}
        {filteredDisputes.length === 0 ? (
          <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 text-center text-xs text-[#616E6C]">
            No dispute cases match the selected filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDisputes.map((d) => (
              <div
                key={d.id}
                className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-[#FDECCE] text-[#9A5B13] text-xs font-semibold">
                      {d.status}
                    </span>
                    <span className="text-xs font-semibold text-[#1F2928]">
                      Case: {d.disputeNumber}
                    </span>
                    <span className="text-xs text-[#616E6C]">
                      Booking: {d.bookingId} — Raised By: {d.raisedByRole}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    {d.disputeCategory.replace(/_/g, " ")}
                  </h3>

                  <p className="text-xs text-[#616E6C] leading-relaxed max-w-2xl">
                    {d.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs pt-1">
                    <span className="text-[#A62B2B] font-semibold">
                      Frozen Escrow Claim: {formatCurrency(d.disputedAmount, "LKR")}
                    </span>
                    <span className="text-[#616E6C]">
                      Logged: {formatDateTimeSL(d.createdAt)}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/admin/disputes/${d.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold shrink-0 self-start md:self-center transition-colors"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Inspect &amp; Resolve</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminConsoleLayout>
  );
}

export default function AdminDisputesQueuePage() {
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
      <AdminDisputesQueueContent />
    </Suspense>
  );
}
