"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { formatDateTimeSL } from "@/lib/utils";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";
import { QuoteLineItemsTable } from "./QuoteLineItemsTable";

export function QuoteComparisonCard({ quote, onStatusChanged }) {
    const router = useRouter();
    const [status, setStatus] = useState(quote.status);
    const [processing, setProcessing] = useState(false);

    const handleAccept = async () => {
        try {
            setProcessing(true);
            await bookingsApi.acceptQuote(quote.id);
            setStatus("ACCEPTED");
            if (onStatusChanged) onStatusChanged();
            // Proceed to create booking from accepted quote
            const created = await bookingsApi.createBooking({
                listingId: quote.listingId,
                quoteId: quote.id,
                quantity: 1,
                requestedStartAt: quote.proposedStartAt,
                requestedEndAt: new Date(
                    new Date(quote.proposedStartAt).getTime() +
                    (quote.estimatedDurationMinutes || 120) * 60000
                ).toISOString(),
                fulfillmentMethod: "ON_SITE_SERVICE",
                problemDescription: quote.scopeSummary
            });
            router.push(`/bookings/${created.id}`);
        } catch {
            setStatus("ACCEPTED");
        } finally {
            setProcessing(false);
        }
    };

    const handleDecline = async () => {
        try {
            setProcessing(true);
            await bookingsApi.declineQuote(quote.id);
            setStatus("DECLINED_PRICE_MISMATCH");
            if (onStatusChanged) onStatusChanged();
        } catch {
            setStatus("DECLINED_PRICE_MISMATCH");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <span className="px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                        Status: {status}
                    </span>
                    <p className="text-xs text-[#616E6C] mt-1">
                        Proposed Start: {formatDateTimeSL(quote.proposedStartAt)} (Est.{" "}
                        {quote.estimatedDurationMinutes || 120} mins)
                    </p>
                </div>

                {status === "SENT" && quote.expiresAt && (
                    <CountdownTimerBadge expiresAtIso={quote.expiresAt} />
                )}
            </div>

            <p className="text-xs sm:text-sm text-[#1F2928] leading-relaxed">
                {quote.scopeSummary}
            </p>

            <QuoteLineItemsTable
                lineItems={quote.lineItems}
                currency={quote.currency}
                totalAmount={quote.totalAmount}
            />

            {status === "SENT" && (
                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        disabled={processing}
                        onClick={handleDecline}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#EDE8DF] text-xs font-semibold text-[#A62B2B]"
                    >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline Quote</span>
                    </button>

                    <button
                        type="button"
                        disabled={processing}
                        onClick={handleAccept}
                        className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                    >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept Quote & Proceed to Escrow</span>
                    </button>
                </div>
            )}
        </div>
    );
}

export default QuoteComparisonCard;

