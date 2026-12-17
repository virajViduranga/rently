"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

const BLOCK_TYPE_META = {
    CONFIRMED_BOOKING: {
        label: "Confirmed Booking + Buffer",
        bg: "bg-[#134E4A] text-[#F7F4EF]"
    },
    CHECKOUT_TEMP_HOLD: {
        label: "15-Min Checkout Lock",
        bg: "bg-[#FDECCE] text-[#9A5B13]"
    },
    TURNAROUND_BUFFER: {
        label: "Turnaround Buffer",
        bg: "bg-[#D5ECE9] text-[#0F3D39]"
    },
    PROVIDER_PERSONAL_OFF: {
        label: "Manual Blackout / Off-Day",
        bg: "bg-[#EDE8DF] text-[#1F2928]"
    }
};

export function UnifiedCalendarGrid({ blocks = [], onDeleteManualBlock }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div>
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    Scheduled Bookings, Turnaround Buffers & Blackout Blocks
                </h3>
                <p className="text-xs text-[#616E6C] mt-0.5">
                    All confirmed rentals and service appointments automatically lock their time window plus preparation buffer.
                </p>
            </div>

            {blocks.length === 0 ? (
                <p className="text-xs text-[#616E6C] py-4">
                    No active blocks or reservations on your calendar.
                </p>
            ) : (
                <div className="divide-y divide-[#DFD9CE]">
                    {blocks.map((blk) => {
                        const meta =
                            BLOCK_TYPE_META[blk.blockType] || BLOCK_TYPE_META.PROVIDER_PERSONAL_OFF;
                        const isManual = blk.blockType !== "CONFIRMED_BOOKING";
                        return (
                            <div
                                key={blk.id}
                                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                            >
                                <div className="space-y-1">
                                    <span className={`inline-block px-2.5 py-0.5 font-semibold font-title capitalize ${meta.bg}`}>
                                        {meta.label}
                                    </span>
                                    <p className="font-semibold text-[#1F2928]">
                                        {blk.notes || "Reserved Slot"}
                                    </p>
                                    <p className="text-[#616E6C]">
                                        From {formatDateTimeSL(blk.startAt)} to{" "}
                                        {formatDateTimeSL(blk.endAt)}
                                    </p>
                                </div>

                                {isManual && onDeleteManualBlock && (
                                  <button
                                      type="button"
                                      onClick={() => onDeleteManualBlock(blk.id)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#FADBD8]/50 text-[#A62B2B] font-medium self-start sm:self-center"
                                  >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Remove Block</span>
                                  </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default UnifiedCalendarGrid;

