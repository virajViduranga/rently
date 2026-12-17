"use client";

import React from "react";

const TARGET_COLLECTIONS = [
  "ALL",
  "disputes",
  "users",
  "listings",
  "verification_records",
  "categories"
];

export function AuditLogFilterBar({ selectedCollection, onChange }) {
  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-3.5 flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-[#616E6C] mr-2">
        Filter by Target Collection:
      </span>
      {TARGET_COLLECTIONS.map((col) => (
        <button
          key={col}
          type="button"
          onClick={() => onChange(col)}
          className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
            selectedCollection === col
              ? "bg-[#134E4A] text-[#F7F4EF]"
              : "bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#1F2928]"
          }`}
        >
          {col}
        </button>
      ))}
    </div>
  );
}
