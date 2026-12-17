"use client";

import React from "react";
import { X, History } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

export function BookingTimelineDrawer({ events = [], isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex justify-end">
            <div className="w-full max-w-md bg-[#FAF8F5] border-l border-[#DFD9CE] h-full p-6 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                        <div className="flex items-center gap-2">
                            <History className="w-4 h-4 text-[#134E4A]" />
                            <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                                Booking State Audit Trail
                            </h3>
                        </div>
                        <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="space-y-4">
                        {events.map((ev, idx) => (
                            <div
                                key={ev.id || idx}
                                className="pl-3.5 border-l-2 border-[#134E4A] space-y-1 text-xs"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-[#1F2928]">
                                        {ev.fromStatus} to {ev.toStatus}
                                    </span>
                                    <span className="text-[#616E6C]">
                                        {formatDateTimeSL(ev.createdAt)}
                                    </span>
                                </div>
                                <p className="text-[#616E6C]">
                                    Actor: {ev.actorType} — {ev.reason || "State transition"}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold mt-6"
                >
                    Close Timeline
                </button>
            </div>
        </div>
    );
}

export default BookingTimelineDrawer;

