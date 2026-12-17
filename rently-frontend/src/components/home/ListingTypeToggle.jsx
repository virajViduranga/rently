"use client";

import React from "react";
import { Wrench, HardHat } from "lucide-react";
import { LISTING_TYPES } from "@/lib/constants";

export function ListingTypeToggle({ value, onChange }) {
    const isItem = value === LISTING_TYPES.ITEM;

    return (
        <div
            role="tablist"
            aria-label="Marketplace Mode"
            className="inline-grid grid-cols-2 bg-[#EDE8DF] p-1"
        >
            <button
                type="button"
                role="tab"
                aria-selected={isItem}
                onClick={() => onChange(LISTING_TYPES.ITEM)}
                className={`flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer font-title capitalize ${isItem
                    ? "bg-[#134E4A] text-[#F7F4EF] shadow-2xs"
                    : "text-[#616E6C] hover:text-[#1F2928]"
                    }`}
            >
                <Wrench className="w-4 h-4" />
                <span>Rent An Item</span>
            </button>

            <button
                type="button"
                role="tab"
                aria-selected={!isItem}
                onClick={() => onChange(LISTING_TYPES.SERVICE)}
                className={`flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer font-title capitalize ${!isItem
                    ? "bg-[#134E4A] text-[#F7F4EF] shadow-2xs"
                    : "text-[#616E6C] hover:text-[#1F2928]"
                    }`}
            >
                <HardHat className="w-4 h-4" />
                <span>Hire A Service</span>
            </button>
        </div>
    );
}
