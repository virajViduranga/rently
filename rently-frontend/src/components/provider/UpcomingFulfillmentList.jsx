"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDateTimeSL, formatCurrency } from "@/lib/utils";
import { BOOKING_STATUS_UI_META } from "@/lib/constants";

export function UpcomingFulfillmentList({ bookings = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        Upcoming Handovers & Active Fulfillments
                    </h3>
                    <p className="text-xs text-[#616E6C] mt-0.5">
                        Verify pre-handover condition photos and 4-digit PIN codes in person.
                    </p>
                </div>
                <Link
                    href="/provider/calendar"
                    className="text-xs font-semibold text-[#134E4A] hover:underline"
                >
                    Open Calendar View
                </Link>
            </div>

            {bookings.length === 0 ? (
                <p className="text-xs text-[#616E6C] py-4">
                    No upcoming handovers or active rentals scheduled right now.
                </p>
            ) : (
                <div className="divide-y divide-[#DFD9CE]">
                    {bookings.map((b) => {
                        const meta = BOOKING_STATUS_UI_META[b.status] || { label: b.status };
                        return (
                            <div
                                key={b.id}
                                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-[11px] font-semibold font-title capitalize">
                                            {meta.label}
                                        </span>
                                        <span className="text-xs text-[#616E6C]">
                                            {b.bookingNumber}
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                                        {b.listingSnapshot?.title}
                                    </p>
                                    <p className="text-xs text-[#616E6C]">
                                        Start: {formatDateTimeSL(b.schedule?.requestedStartAt)} — End:{" "}
                                        {formatDateTimeSL(b.schedule?.requestedEndAt)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4 shrink-0">
                                    <div className="text-right">
                                        <span className="block text-[11px] text-[#616E6C] font-title capitalize">
                                            Net Payout
                                        </span>
                                        <span className="text-sm font-semibold text-[#134E4A]">
                                            {formatCurrency(
                                                b.pricingSnapshot?.netProviderPayoutEstimate,
                                                b.pricingSnapshot?.currency
                                            )}
                                        </span>
                                    </div>

                                    <Link
                                        href={`/bookings/${b.id}`}
                                        className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                                    >
                                        <span>Manage Handover</span>
                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default UpcomingFulfillmentList;

