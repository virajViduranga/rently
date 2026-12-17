"use client";

import React from "react";

export function AdminKpiGrid({ stats = {} }) {
  const items = [
    {
      label: "Total Registered Users",
      value: stats.totalUsers ?? 142,
      sub: "Customers, Providers & Staff"
    },
    {
      label: "Pending Provider KYC",
      value: stats.pendingProviderKycCount ?? 4,
      sub: "FIFO verification queue"
    },
    {
      label: "Flagged Listings",
      value: stats.pendingModerationListingsCount ?? 2,
      sub: "Awaiting moderator check"
    },
    {
      label: "Open Abuse Reports",
      value: stats.openReportsCount ?? 3,
      sub: "Prioritized by risk level"
    },
    {
      label: "Active Escrow Disputes",
      value: stats.openDisputesCount ?? 2,
      sub: "Frozen deposit claims"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 space-y-1"
        >
          <span className="block text-xs text-[#616E6C]">{item.label}</span>
          <span className="block text-2xl font-semibold font-title text-[#1F2928]">
            {item.value}
          </span>
          <span className="block text-[11px] text-[#616E6C]">{item.sub}</span>
        </div>
      ))}
    </div>
  );
}
