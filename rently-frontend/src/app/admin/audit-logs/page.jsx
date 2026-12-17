"use client";

import React, { useState, Suspense } from "react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { AuditLogFilterBar } from "@/components/admin/AuditLogFilterBar";
import { JsonDiffInspectorDrawer } from "@/components/admin/JsonDiffInspectorDrawer";
import { formatDateTimeSL } from "@/lib/utils";

const INITIAL_AUDIT_LOGS = [
  {
    id: "aud-1",
    actorUserId: "admin@rently.lk",
    actorRole: "SUPER_ADMIN",
    action: "RESOLVE_DISPUTE_PARTIAL_REFUND_SPLIT",
    targetCollection: "disputes",
    targetId: "dsp-seed-1",
    reasonJustification:
      "Deducted LKR 3,500 battery replacement cost from deposit; refunded LKR 4,500 to customer.",
    afterSnapshot: {
      customerRefund: 4500,
      providerPayout: 5120,
      platformFee: 180
    },
    createdAt: "2026-11-18T08:40:00Z"
  },
  {
    id: "aud-2",
    actorUserId: "admin@rently.lk",
    actorRole: "TRUST_SAFETY_MODERATOR",
    action: "REVIEW_KYC_APPROVE",
    targetCollection: "verification_records",
    targetId: "kyc-rec-1",
    reasonJustification: "Verified NIC front/back and live selfie match.",
    afterSnapshot: { providerStatus: "ACTIVE", kycTier: "TIER_2_NIC_SELFIE" },
    createdAt: "2026-11-18T07:15:00Z"
  }
];

function AdminAuditLogsContent() {
  const [selectedCollection, setSelectedCollection] = useState("ALL");
  const [inspectTarget, setInspectTarget] = useState(null);

  const filtered = INITIAL_AUDIT_LOGS.filter(
    (log) =>
      selectedCollection === "ALL" ||
      log.targetCollection === selectedCollection
  );

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            Immutable Security &amp; Administrative Audit Logs (FR-ADM-09)
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Every privileged role change, moderation action, and financial escrow adjustment is permanently recorded.
          </p>
        </div>

        <AuditLogFilterBar
          selectedCollection={selectedCollection}
          onChange={setSelectedCollection}
        />

        <div className="bg-[#FAF8F5] border border-[#DFD9CE] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
                <th className="py-2.5 px-3 font-semibold">Timestamp</th>
                <th className="py-2.5 px-3 font-semibold">Staff Actor &amp; Role</th>
                <th className="py-2.5 px-3 font-semibold">Action</th>
                <th className="py-2.5 px-3 font-semibold">Collection</th>
                <th className="py-2.5 px-3 font-semibold">Justification</th>
                <th className="py-2.5 px-3 font-semibold text-right">Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFD9CE]">
              {filtered.map((log) => (
                <tr key={log.id} className="text-[#1F2928] hover:bg-[#F7F4EF]/50">
                  <td className="py-2.5 px-3 text-[#616E6C]">
                    {formatDateTimeSL(log.createdAt)}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold block">{log.actorUserId}</span>
                    <span className="text-[#616E6C]">{log.actorRole}</span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#134E4A]">
                    {log.action}
                  </td>
                  <td className="py-2.5 px-3">{log.targetCollection}</td>
                  <td className="py-2.5 px-3 max-w-xs truncate">
                    {log.reasonJustification}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setInspectTarget(log)}
                      className="px-3 py-1 bg-[#EDE8DF] hover:bg-[#DFD9CE] font-semibold text-[#1F2928] transition-colors"
                    >
                      Inspect Diff
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <JsonDiffInspectorDrawer
        logEntry={inspectTarget}
        isOpen={Boolean(inspectTarget)}
        onClose={() => setInspectTarget(null)}
      />
    </AdminConsoleLayout>
  );
}

export default function AdminAuditLogsPage() {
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
      <AdminAuditLogsContent />
    </Suspense>
  );
}
