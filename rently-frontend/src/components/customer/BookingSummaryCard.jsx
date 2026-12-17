"use client";

import React from "react";
import Link from "next/link";
import { Calendar, ArrowUpRight } from "lucide-react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";
import { BOOKING_STATUS_UI_META } from "@/lib/constants";

export function BookingSummaryCard({ booking }) {
    const snap = booking?.listingSnapshot || {};
    const price = booking?.pricingSnapshot || {};
    const sched = booking?.schedule || {};
    const statusMeta = BOOKING_STATUS_UI_META[booking?.status] || {
        label: booking?.status
    };

    const photoUrl =
        snap.primaryImageUrl ||
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80";

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] flex flex-col sm:flex-row overflow-hidden">
            {/* Thumbnail */}
            <div className="sm:w-44 aspect-[16/10] sm:aspect-auto bg-[#EDE8DF] shrink-0">
                <img
                    src={photoUrl}
                    alt={snap.title || "Booked item"}
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#616E6C]">
                            Ref: {booking?.bookingNumber}
                        </span>
                        <span className="px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                            {statusMeta.label}
                        </span>
                    </div>

                    <Link
                        href={`/bookings/${booking?.id}`}
                        className="block text-sm font-semibold font-title capitalize text-[#1F2928] hover:text-[#134E4A]"
                    >
                        {snap.title}
                    </Link>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6 text-xs text-[#616E6C] pt-1">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#134E4A]" />
                            <span>Start: {formatDateTimeSL(sched.requestedStartAt)}</span>
                        </div>
                        <div>
                            <span>End: {formatDateTimeSL(sched.requestedEndAt)}</span>
                        </div>
                    </div>
                </div>

                <div className="pt-3 border-t border-[#DFD9CE] flex items-center justify-between gap-3">
                    <div className="text-xs">
                        <span className="text-[#616E6C] block font-title capitalize">Total Held In Escrow</span>
                        <span className="text-sm font-semibold text-[#1F2928]">
                            {formatCurrency(price.totalChargeAmount, price.currency)}
                        </span>
                    </div>

                    <Link
                        href={`/bookings/${booking?.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors"
                    >
                        <span>
                            {booking?.status === "AWAITING_PAYMENT"
                                ? "Complete Escrow Payment"
                                : booking?.status === "CONFIRMED"
                                    ? "View Handover PIN"
                                    : "Open Booking Center"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default BookingSummaryCard;

