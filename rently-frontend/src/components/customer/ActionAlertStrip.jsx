"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";

export function ActionAlertStrip({ actionItems = [] }) {
    if (!Array.isArray(actionItems) || actionItems.length === 0) return null;

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] border-l-4 border-l-[#D97724] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1F2928]">
                <AlertCircle className="w-4 h-4 text-[#D97724] shrink-0" />
                <span className="font-title capitalize">Action Required ({actionItems.length})</span>
            </div>

            <div className="divide-y divide-[#DFD9CE]">
                {actionItems.map((item, idx) => {
                    const text = typeof item === "string" ? item : item.message;
                    const href = typeof item === "object" && item.href ? item.href : "/bookings";
                    return (
                        <div
                            key={idx}
                            className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                            <p className="text-xs sm:text-sm text-[#1F2928]">{text}</p>
                            <Link
                                href={href}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] hover:underline shrink-0"
                            >
                                <span>Resolve Now</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default ActionAlertStrip;

