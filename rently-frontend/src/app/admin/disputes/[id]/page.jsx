"use client";

import React, { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { SideBySideEvidenceViewer } from "@/components/disputes/SideBySideEvidenceViewer";
import { LegalIncidentPackBadge } from "@/components/admin/LegalIncidentPackBadge";
import { RequestProof24hModal } from "@/components/admin/RequestProof24hModal";
import { GranularEscrowSplitForm } from "@/components/admin/GranularEscrowSplitForm";
import { formatCurrency } from "@/lib/utils";

const FALLBACK_DISPUTE = {
  id: "dsp-seed-1",
  disputeNumber: "DSP-2026-0041",
  bookingId: "bk-seed-101",
  raisedByUserId: "provider-1",
  raisedByRole: "PROVIDER",
  counterpartyUserId: "customer-1",
  disputeCategory: "ITEM_DAMAGED_BY_CUSTOMER",
  disputedAmount: 3500,
  status: "UNDER_MODERATOR_REVIEW",
  legalIncidentPack: { isGenerated: false }
};

function AdminDisputeResolutionContent() {
  const params = useParams();
  const disputeId = params?.id || "dsp-seed-1";
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [dispute, setDispute] = useState({ ...FALLBACK_DISPUTE, id: disputeId });

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-[#616E6C]">
              Dispute Ticket: {dispute.disputeNumber}
            </span>
            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928] mt-0.5">
              Side-by-Side Evidence &amp; Granular Escrow Split
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setProofModalOpen(true)}
            className="px-4 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold transition-colors"
          >
            Request Additional Proof (24h Timer)
          </button>
        </div>

        {/* Disputed Amount Header Summary */}
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-[#616E6C] block">Case Status</span>
            <span className="font-semibold text-[#1F2928] text-sm mt-0.5 block">
              {dispute.status}
            </span>
          </div>
          <div>
            <span className="text-[#616E6C] block">Disputed Escrow Claim</span>
            <span className="font-semibold text-[#A62B2B] text-sm mt-0.5 block">
              {formatCurrency(dispute.disputedAmount, "LKR")}
            </span>
          </div>
          <div>
            <span className="text-[#616E6C] block">Resolution Protocol</span>
            <span className="font-semibold text-[#134E4A] text-sm mt-0.5 block">
              3-way balanced split (FR-ADM-06, FR-SUP-04)
            </span>
          </div>
        </div>

        <LegalIncidentPackBadge legalPack={dispute.legalIncidentPack} />

        {/* Side-by-Side Pre-Handover vs Post-Return Photos */}
        <SideBySideEvidenceViewer />

        {/* Granular 3-Way Escrow & Deposit Split Form */}
        <GranularEscrowSplitForm
          dispute={dispute}
          totalPoolAvailable={9800}
          onResolved={() => setDispute({ ...dispute, status: "RESOLVED" })}
        />
      </div>

      <RequestProof24hModal
        dispute={dispute}
        isOpen={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        onProofRequested={() =>
          setDispute({ ...dispute, status: "AWAITING_ADDITIONAL_PROOF_24H" })
        }
      />
    </AdminConsoleLayout>
  );
}

export default function AdminDisputeResolutionPage() {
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
      <AdminDisputeResolutionContent />
    </Suspense>
  );
}
