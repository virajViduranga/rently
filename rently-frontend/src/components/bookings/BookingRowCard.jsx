"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";
import { BOOKING_STATUS_UI_META } from "@/lib/constants";

export function BookingRowCard({ booking }) {
    const snap = booking?.listingSnapshot || {};
    const price = booking?.pricingSnapshot || {};
    const sched = booking?.schedule || {};
    const meta = BOOKING_STATUS_UI_META[booking?.status] || { label: booking?.status };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
                <div className="w-24 h-18 bg-[#EDE8DF] border border-[#DFD9CE] shrink-0 overflow-hidden">
                    <img
                        src={
                            snap.primaryImageUrl ||
                            "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&q=80"
                        }
                        alt={snap.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-[11px] font-semibold font-title capitalize">
                            {snap.listingType === "SERVICE" ? "SERVICE" : "ITEM RENTAL"}
                        </span>
                        <span className="text-xs text-[#616E6C]">{booking?.bookingNumber}</span>
                    </div>

                    <Link
                        href={`/bookings/${booking?.id}`}
                        className="block text-sm font-semibold font-title capitalize text-[#1F2928] hover:text-[#134E4A]"
                    >
                        {snap.title}
                    </Link>

                    <p className="text-xs text-[#616E6C]">
                        Scheduled: {formatDateTimeSL(sched.requestedStartAt)} to{" "}
                        {formatDateTimeSL(sched.requestedEndAt)}
                    </p>
                </div>
            </div>

            <div className="flex sm:items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-[#DFD9CE]">
                <div className="space-y-0.5 text-left md:text-right">
                    <span className="inline-block px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                        {meta.label}
                    </span>
                    <p className="text-sm font-semibold text-[#1F2928] pt-1">
                        {formatCurrency(price.totalChargeAmount, price.currency)}
                    </p>
                    {price.securityDepositAmount > 0 && (
                        <p className="text-[11px] text-[#616E6C]">
                            Includes {formatCurrency(price.securityDepositAmount, price.currency)} deposit
                        </p>
                    )}
                </div>

                <Link
                    href={`/bookings/${booking?.id}`}
                    className="inline-flex items-center gap-1 px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold self-center shrink-0"
                >
                    <span>Manage</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </div>
    );
}

export default BookingRowCard;

