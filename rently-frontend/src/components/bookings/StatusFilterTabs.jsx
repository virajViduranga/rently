"use client";

import React from "react";

const TABS = [
    { key: "ALL", label: "All Bookings" },
    { key: "UPCOMING", label: "Upcoming" },
    { key: "ACTIVE", label: "Active" },
    { key: "COMPLETED", label: "Completed" },
    { key: "CANCELLED", label: "Cancelled" },
    { key: "DISPUTED", label: "Disputed" }
];

export function StatusFilterTabs({ activeTab = "ALL", onChange }) {
    return (
        <div className="flex flex-wrap items-center border-b border-[#DFD9CE] bg-[#FAF8F5]">
            {TABS.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => onChange(tab.key)}
                        className={`px-4 py-3 text-xs font-semibold font-title capitalize border-b-2 transition-colors ${
                            isActive
                                ? "border-[#134E4A] text-[#134E4A] bg-[#EDE8DF]/50"
                                : "border-transparent text-[#616E6C] hover:text-[#1F2928]"
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}

export default StatusFilterTabs;

