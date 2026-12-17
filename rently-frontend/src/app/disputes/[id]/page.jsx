"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { SideBySideEvidenceViewer } from "@/components/disputes/SideBySideEvidenceViewer";
import { DisputeProofUploadCard } from "@/components/disputes/DisputeProofUploadCard";
import { formatCurrency } from "@/lib/utils";

const FALLBACK_DISPUTE = {
  id: "dsp-seed-1",
  disputeNumber: "DSP-2026-0041",
  bookingId: "bk-seed-101",
  disputeCategory: "ITEM_DAMAGED_BY_CUSTOMER",
  disputedAmount: 3500,
  description:
    "Provider claimed secondary 18V battery casing was cracked upon return (LKR 3,500 replacement cost). Remaining LKR 4,500 of the LKR 8,000 deposit is undisputed.",
  status: "AWAITING_ADDITIONAL_PROOF_24H",
  evidenceBundle: {
    additionalProofRequested: {
      promptMessage:
        "Moderator request: Please upload the authorized Bosch service center replacement battery quote within 24 hours.",
      deadlineAt: new Date(Date.now() + 19 * 3600 * 1000).toISOString()
    }
  }
};

function ParticipantDisputeEvidenceContent() {
  const params = useParams();
  const disputeId = params?.id || "dsp-seed-1";
  const dispute = { ...FALLBACK_DISPUTE, id: disputeId };

  return (
    <RoleGuard requireAuth>
      <WorkspaceShellLayout>
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-medium text-[#616E6C]">
                Dispute Case: {dispute.disputeNumber}
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928] mt-0.5">
                Dispute Evidence & Deposit Protection Review
              </h1>
            </div>

            <span className="px-3 py-1 bg-[#FDECCE] text-[#9A5B13] text-xs font-semibold">
              Status: {dispute.status}
            </span>
          </div>

          {/* Disputed Amount Summary Strip */}
          <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="block text-[#616E6C]">Dispute Category</span>
              <span className="text-sm font-semibold text-[#1F2928] mt-0.5 block">
                {dispute.disputeCategory}
              </span>
            </div>
            <div>
              <span className="block text-[#616E6C]">
                Disputed Amount Frozen in Escrow
              </span>
              <span className="text-sm font-semibold text-[#A62B2B] mt-0.5 block">
                {formatCurrency(dispute.disputedAmount, "LKR")}
              </span>
            </div>
            <div>
              <span className="block text-[#616E6C]">Protection Rule</span>
              <span className="text-sm font-semibold text-[#134E4A] mt-0.5 block">
                Only the disputed portion is held; auto-resolves if proof is not provided in 24h
              </span>
            </div>
          </div>

          <SideBySideEvidenceViewer />

          <DisputeProofUploadCard dispute={dispute} />
        </div>
      </WorkspaceShellLayout>
    </RoleGuard>
  );
}

export default function ParticipantDisputeEvidencePage() {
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
      <ParticipantDisputeEvidenceContent />
    </Suspense>
  );
}

