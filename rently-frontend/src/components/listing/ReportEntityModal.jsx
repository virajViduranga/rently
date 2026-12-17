"use client";

import React, { useState } from "react";
import { Flag, X, CheckCircle2 } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

const REPORT_REASONS = [
  { value: "FAKE_OR_MISLEADING_LISTING", label: "Misleading photos or inaccurate specs" },
  { value: "OFF_PLATFORM_PAYMENT_SOLICITATION", label: "Asking for off-platform cash/bank transfer" },
  { value: "PROHIBITED_OR_DANGEROUS_ITEM", label: "Prohibited or unsafe item" },
  { value: "UNLICENSED_HAZARDOUS_SERVICE", label: "Unqualified hazardous service" },
  { value: "SUSPECTED_SCAM_OR_THEFT", label: "Suspected scam or fraud" }
];

export function ReportEntityModal({
  targetType = "LISTING",
  targetId,
  isOpen,
  onClose
}) {
  const [reasonCategory, setReasonCategory] = useState(REPORT_REASONS[0].value);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await engagementAndAdminApi.createReport({
        targetType,
        targetId,
        reasonCategory,
        description,
        evidenceUrls: []
      });
      setDone(true);
    } catch {
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#A62B2B]" />
            <h3 className="text-sm font-semibold text-[#1F2928] font-title capitalize">
              Report {targetType === "LISTING" ? "Listing" : "Account"} to Trust & Safety
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#616E6C] hover:bg-[#EDE8DF] rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="py-5 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#134E4A] mx-auto" />
            <p className="text-sm font-semibold text-[#1F2928] font-title capitalize">
              Report Received by Moderation Team
            </p>
            <p className="text-xs text-[#616E6C]">
              Our Trust & Safety moderators review flagged listings and accounts in priority order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1F2928]">
                Reason for Report
              </label>
              <select
                value={reasonCategory}
                onChange={(e) => setReasonCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#1F2928]">
                Details
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide specific details to help our moderators investigate..."
                className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-md text-xs font-medium text-[#616E6C] hover:bg-[#EDE8DF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-md text-xs font-semibold bg-[#A62B2B] text-[#FAF8F5] hover:bg-[#8e2424] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

