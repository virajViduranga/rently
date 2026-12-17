"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";

const SORT_OPTIONS = [
    { value: "NEWEST", label: "Newest Arrivals" },
    { value: "PRICE_ASC", label: "Price: Low to High" },
    { value: "PRICE_DESC", label: "Price: High to Low" },
    { value: "RATING_DESC", label: "Highest Rated" }
];

export function SortDropdown({ value = "NEWEST", onChange }) {
    return (
        <div className="inline-flex items-center gap-2 bg-[#FAF8F5] border border-[#DFD9CE] rounded-md px-3 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#616E6C] shrink-0" />
            <label htmlFor="sort-listings-select" className="text-xs text-[#616E6C] shrink-0">
                Sort by
            </label>
            <select
                id="sort-listings-select"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="text-xs font-medium text-[#1F2928] bg-transparent focus:outline-none pr-1 cursor-pointer"
            >
                {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
}