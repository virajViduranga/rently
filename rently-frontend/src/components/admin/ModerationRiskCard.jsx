"use client";

import React from "react";
import { formatCurrency } from "@/lib/utils";

export function ModerationRiskCard({ listing, onOpenActionModal }) {
  const riskScore = listing.moderationMeta?.riskScore ?? 0.75;
  const flags = listing.moderationMeta?.flaggedKeywords || [
    "High Deposit Anomaly (> LKR 100,000)"
  ];

  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 bg-[#FDECCE] text-[#9A5B13] text-xs font-semibold">
            Risk Score: {(riskScore * 100).toFixed(0)} / 100
          </span>
          <span className="text-xs text-[#616E6C]">
            Type: {listing.listingType} — City: {listing.city}
          </span>
        </div>

        <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
          {listing.title}
        </h3>

        <p className="text-xs text-[#616E6C]">
          Flagged Triggers: {flags.join(", ")} — Security Deposit:{" "}
          {formatCurrency(listing.pricing?.securityDepositAmount || 120000, "LKR")}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onOpenActionModal(listing)}
        className="px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold shrink-0 self-start md:self-center transition-colors"
      >
        Review & Take Action
      </button>
    </div>
  );
}
