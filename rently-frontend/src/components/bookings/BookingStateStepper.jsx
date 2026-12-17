"use client";

import React from "react";
import { Check, AlertTriangle } from "lucide-react";

const LIFECYCLE_STEPS = [
    { key: "REQUESTED", label: "1. Requested", matches: ["PENDING", "ACCEPTED"] },
    { key: "ESCROW", label: "2. Escrow Lock", matches: ["AWAITING_PAYMENT", "CONFIRMED", "READY_FOR_PICKUP"] },
    { key: "ACTIVE", label: "3. Handover & In Use", matches: ["IN_PROGRESS", "PAUSED_BREAKDOWN", "OVERDUE"] },
    { key: "INSPECTION", label: "4. Return Inspection", matches: ["RETURN_PENDING"] },
    { key: "COMPLETED", label: "5. Settled", matches: ["COMPLETED"] }
];

export function BookingStateStepper({ status }) {
    const isTerminalNegative = [
        "CANCELLED",
        "DECLINED",
        "EXPIRED",
        "REJECTED_AT_HANDOVER",
        "DISPUTED"
    ].includes(status);

    const activeStageIndex = LIFECYCLE_STEPS.findIndex((s) =>
        s.matches.includes(status)
    );

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#616E6C] font-title capitalize">
                    Booking Lifecycle State
                </span>
                <span className="px-2.5 py-1 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                    Current Status: {status}
                </span>
            </div>

            {isTerminalNegative ? (
                <div className="p-3.5 bg-[#FADBD8]/70 border border-[#DFD9CE] flex items-center gap-2.5 text-xs font-semibold text-[#A62B2B]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                        {status === "REJECTED_AT_HANDOVER"
                            ? "Item was rejected at handover due to condition failure. 100% Escrow & Deposit refund processed."
                            : status === "DISPUTED"
                                ? "Booking is currently under Trust & Safety Dispute Review. Disputed deposit portion is frozen."
                                : `Booking ended with status: ${status}`}
                    </span>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {LIFECYCLE_STEPS.map((step, idx) => {
                        const isDone = activeStageIndex > idx || status === "COMPLETED";
                        const isCurrent = activeStageIndex === idx && status !== "COMPLETED";
                        return (
                            <div
                                key={step.key}
                                className={`p-3 border text-xs transition-colors ${
                                    isCurrent
                                        ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
                                        : isDone
                                            ? "bg-[#D5ECE9] text-[#0F3D39] border-[#DFD9CE]"
                                            : "bg-[#F7F4EF] text-[#616E6C] border-[#DFD9CE]"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold font-title capitalize">{step.label}</span>
                                    {isDone && <Check className="w-3.5 h-3.5 shrink-0" />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default BookingStateStepper;

