"use client";

import React from "react";
import Link from "next/link";

export function EmptyStateCard({
    title = "No items found",
    description = "Explore the marketplace to add items here.",
    actionLabel = "Browse Marketplace",
    actionHref = "/search"
}) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 text-center max-w-lg mx-auto my-8 space-y-4">
            <div className="space-y-1.5">
                <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">{title}</h3>
                <p className="text-xs text-[#616E6C] leading-relaxed">{description}</p>
            </div>
            <div>
                <Link
                    href={actionHref}
                    className="inline-block px-5 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors"
                >
                    {actionLabel}
                </Link>
            </div>
        </div>
    );
}

export default EmptyStateCard;

