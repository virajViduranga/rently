"use client";

import React from "react";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";

export function StructuredQuoteChatCard({ payload = {} }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-3.5 space-y-2.5 max-w-sm">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold font-title capitalize text-[#134E4A]">
                    <FileText className="w-3.5 h-3.5 text-[#D97724]" />
                    <span>
                        {payload.cardType === "TIME_PROPOSAL"
                            ? "Proposed Schedule Change"
                            : "Locked Service Quote"}
                    </span>
                </div>
                <span className="px-2 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-[10px] font-semibold font-title capitalize">
                    {payload.status || "SENT"}
                </span>
            </div>

            {payload.scopeSummary && (
                <p className="text-xs text-[#1F2928] leading-relaxed">
                    {payload.scopeSummary}
                </p>
            )}

            <div className="pt-2 border-t border-[#DFD9CE] flex items-center justify-between gap-3 text-xs">
                <div>
                    {payload.proposedStartAt && (
                        <span className="block text-[11px] text-[#616E6C]">
                            Date: {formatDateTimeSL(payload.proposedStartAt, false)}
                        </span>
                    )}
                    {payload.totalAmount !== undefined && (
                        <span className="font-semibold text-[#1F2928]">
                            {formatCurrency(payload.totalAmount, payload.currency || "LKR")}
                        </span>
                    )}
                </div>

                <Link
                    href={payload.targetHref || "/quotes"}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                >
                    <span>View & Accept</span>
                    <ArrowRight className="w-3 h-3" />
                </Link>
            </div>
        </div>
    );
}

export default StructuredQuoteChatCard;

