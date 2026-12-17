"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export function ListingActionModal({ listing, isOpen, onClose, onConfirmAction }) {
  const [action, setAction] = useState("APPROVE");
  const [reason, setReason] = useState(
    "Verified replacement value invoice; high security deposit approved."
  );

  if (!isOpen || !listing) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmAction(listing.id, { action, reason });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
          <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
            Moderate Listing (FR-ADM-03)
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
          <p className="font-semibold text-[#1F2928]">{listing.title}</p>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Moderation Decision
            </label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              <option value="APPROVE">APPROVE (Publish Live)</option>
              <option value="PAUSE">PAUSE (Require Provider Edit)</option>
              <option value="HIDE">HIDE (Policy Violation + Strike)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Mandatory Audit Log Reason
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
              className="px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
            >
              Execute Moderation Decision
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
