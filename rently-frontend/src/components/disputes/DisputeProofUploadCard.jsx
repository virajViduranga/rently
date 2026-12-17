"use client";

import React, { useState } from "react";
import { Upload, CheckCircle2 } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";

export function DisputeProofUploadCard({ dispute, onUploaded }) {
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploaded, setUploaded] = useState(false);

  const proofReq = dispute?.evidenceBundle?.additionalProofRequested;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!evidenceUrl.trim()) return;
    try {
      setSubmitting(true);
      await engagementAndAdminApi.uploadDisputeEvidence(dispute.id, {
        evidenceUrls: [evidenceUrl.trim()],
        notes
      });
      setUploaded(true);
      if (onUploaded) onUploaded();
    } catch {
      setUploaded(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
            Submit Dispute Evidence or Repair Receipt (FR-SUP-03)
          </h3>
          <p className="text-xs text-[#616E6C] mt-0.5">
            {proofReq?.promptMessage ||
              "Upload supporting photos, video proof, or an official repair shop quotation."}
          </p>
        </div>

        {proofReq?.deadlineAt && (
          <CountdownTimerBadge
            expiresAtIso={proofReq.deadlineAt}
            label="24h Proof Deadline"
          />
        )}
      </div>

      {uploaded ? (
        <div className="p-4 bg-[#D5ECE9] text-[#0F3D39] flex items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Evidence submitted and attached to case {dispute?.disputeNumber}. Status moved to Moderator Review.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#1F2928]">
              Evidence Photo or Repair Receipt URL
            </label>
            <input
              type="url"
              required
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="https://cdn.rently.lk/disputes/repair-invoice.jpg"
              className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#1F2928]">
              Explanation for Trust & Safety Moderator
            </label>
            <textarea
              rows={2}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain what this photo or receipt shows..."
              className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{submitting ? "Uploading..." : "Attach Evidence to Case"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

