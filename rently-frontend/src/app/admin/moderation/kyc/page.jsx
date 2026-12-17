"use client";

import React, { useState, Suspense } from "react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { KycDocumentInspector } from "@/components/admin/KycDocumentInspector";
import { FieldFailureSelectorModal } from "@/components/admin/FieldFailureSelectorModal";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

const INITIAL_KYC_QUEUE = [
  {
    id: "kyc-rec-1",
    userId: "user-chaminda-88",
    verificationType: "NIC_IDENTITY",
    status: "PENDING",
    createdAt: "2026-11-18T06:40:00Z",
    documentData: {
      documentNumberMasked: "*****4921",
      frontImageUrl:
        "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80",
      backImageUrl:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=600&q=80",
      selfieImageUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
    }
  }
];

function AdminKycQueueContent() {
  const [queue, setQueue] = useState(INITIAL_KYC_QUEUE);
  const [rejectModalRecord, setRejectModalRecord] = useState(null);

  const handleApprove = async (recordId) => {
    setQueue((prev) => prev.filter((r) => r.id !== recordId));
    try {
      await engagementAndAdminApi.reviewAdminKyc(recordId, {
        decision: "APPROVE"
      });
    } catch {
      // Offline demo fallback
    }
  };

  const handleFieldReject = async (recordId, payload) => {
    setQueue((prev) => prev.filter((r) => r.id !== recordId));
    try {
      await engagementAndAdminApi.reviewAdminKyc(recordId, payload);
    } catch {
      // Offline demo fallback
    }
  };

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            KYC &amp; Provider Verification Queue
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Inspect provider identity submissions in FIFO order. If one photo is blurry, request a single-field retry without discarding their application.
          </p>
        </div>

        {queue.length === 0 ? (
          <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 text-center text-xs text-[#616E6C]">
            All pending KYC records have been reviewed.
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((rec) => (
              <KycDocumentInspector
                key={rec.id}
                record={rec}
                onApprove={handleApprove}
                onOpenFieldRejectModal={setRejectModalRecord}
              />
            ))}
          </div>
        )}
      </div>

      <FieldFailureSelectorModal
        record={rejectModalRecord}
        isOpen={Boolean(rejectModalRecord)}
        onClose={() => setRejectModalRecord(null)}
        onSubmitFieldRejection={handleFieldReject}
      />
    </AdminConsoleLayout>
  );
}

export default function AdminKycQueuePage() {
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
      <AdminKycQueueContent />
    </Suspense>
  );
}
