"use client";

import React from "react";

export function KpiMetricStrip({
    pendingRequestsCount = 0,
    activeRentalsCount = 0,
    publishedListingsCount = 0,
    draftOrPausedCount = 0
}) {
    const metrics = [
        {
            label: "Awaiting Your Approval",
            value: pendingRequestsCount,
            sub: "2-hour response window"
        },
        {
            label: "Active Rentals & Jobs",
            value: activeRentalsCount,
            sub: "Protected in Escrow"
        },
        {
            label: "Published Listings",
            value: publishedListingsCount,
            sub: "Live in local search"
        },
        {
            label: "Draft / Paused Listings",
            value: draftOrPausedCount,
            sub: "Hidden from public search"
        }
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m) => (
                <div
                    key={m.label}
                    className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 space-y-1"
                >
                    <span className="block text-xs text-[#616E6C] font-title capitalize">{m.label}</span>
                    <span className="block text-2xl font-semibold text-[#1F2928]">
                        {m.value}
                    </span>
                    <span className="block text-[11px] text-[#616E6C]">{m.sub}</span>
                </div>
            ))}
        </div>
    );
}

export default KpiMetricStrip;

