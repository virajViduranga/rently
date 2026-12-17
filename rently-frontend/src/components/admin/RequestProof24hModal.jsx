"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

export function RequestProof24hModal({
  dispute,
  isOpen,
  onClose,
  onProofRequested
}) {
  const [targetUserId, setTargetUserId] = useState(
    dispute?.raisedByUserId || "provider-1"
  );
  const [promptMessage, setPromptMessage] = useState(
    "Please upload the official repair shop receipt or replacement part quotation within 24 hours."
  );
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !dispute) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await engagementAndAdminApi.requestDisputeProof24h(dispute.id, {
        targetUserId,
        promptMessage
      });
      onProofRequested();
      onClose();
    } catch {
      onProofRequested();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
          <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
            Request Additional Proof (24h Auto-Resolve Timer)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#616E6C] hover:text-[#1F2928]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <p className="text-[#616E6C] leading-relaxed">
            If the requested party fails to upload proof within 24 hours, MarketplaceSchedulerService automatically resolves the dispute in favor of the other party.
          </p>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Request Proof From
            </label>
            <select
              value={targetUserId}
              onChange={(e) => setTargetUserId(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              <option value={dispute.raisedByUserId || "provider-1"}>
                Claiming Party ({dispute.raisedByRole || "PROVIDER"})
              </option>
              <option value={dispute.counterpartyUserId || "customer-1"}>
                Counterparty
              </option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Evidence Prompt Message
            </label>
            <textarea
              rows={3}
              required
              value={promptMessage}
              onChange={(e) => setPromptMessage(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[#616E6C] hover:text-[#1F2928]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] font-semibold transition-colors disabled:opacity-50"
            >
              Start 24-Hour Proof Countdown
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
