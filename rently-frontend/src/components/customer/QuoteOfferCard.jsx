"use client";

import React from "react";
import Link from "next/link";
import { FileText, ArrowRight } from "lucide-react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";

export function QuoteOfferCard({ quote }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#D97724]" />
                    <span className="text-xs font-semibold font-title capitalize text-[#1F2928]">
                        Service Quote ({quote.status})
                    </span>
                </div>
                {quote.expiresAt && <CountdownTimerBadge expiresAtIso={quote.expiresAt} />}
            </div>

            <p className="text-xs sm:text-sm text-[#1F2928] line-clamp-2">
                {quote.scopeSummary}
            </p>

            <div className="pt-2 border-t border-[#DFD9CE] flex items-center justify-between gap-2">
                <div>
                    <span className="block text-[11px] text-[#616E6C]">
                        Proposed Date: {formatDateTimeSL(quote.proposedStartAt, false)}
                    </span>
                    <span className="text-sm font-semibold text-[#134E4A]">
                        {formatCurrency(quote.totalAmount, quote.currency)}
                    </span>
                </div>

                <Link
                    href="/quotes"
                    className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold transition-colors"
                >
                    <span>Review Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}

export default QuoteOfferCard;

