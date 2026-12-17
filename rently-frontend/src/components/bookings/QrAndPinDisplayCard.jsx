"use client";

import React from "react";
import { MapPin, KeyRound, ShieldCheck } from "lucide-react";

export function QrAndPinDisplayCard({
    booking,
    unlockedPins = { handoverStartPin: "4821", returnPin: "9315" }
}) {
    const isAddressUnlocked = [
        "CONFIRMED",
        "READY_FOR_PICKUP",
        "IN_PROGRESS",
        "RETURN_PENDING",
        "COMPLETED"
    ].includes(booking?.status);

    if (!isAddressUnlocked) {
        return (
            <div className="bg-[#EDE8DF] border border-[#DFD9CE] p-4 text-xs text-[#616E6C]">
                Exact pickup address and 4-digit handover PIN codes will unlock immediately after Escrow payment is completed.
            </div>
        );
    }

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold font-title capitalize text-[#134E4A]">
                        <MapPin className="w-4 h-4" />
                        <span>Unlocked Handover / Service Address</span>
                    </div>
                    <p className="text-sm font-semibold text-[#1F2928]">
                        {booking?.fulfillment?.handoverAddress || "No 42, Kandy Road, Mirigama"}
                    </p>
                </div>

                <span className="px-2.5 py-1 bg-[#D5ECE9] text-[#0F3D39] text-xs font-semibold font-title capitalize">
                    Escrow Verified
                </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#DFD9CE]">
                <div className="p-3 bg-[#F7F4EF] border border-[#DFD9CE] space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#616E6C] font-title capitalize">
                        <KeyRound className="w-3.5 h-3.5 text-[#134E4A]" />
                        <span>Handover Start PIN (Pickup)</span>
                    </div>
                    <p className="text-lg font-bold tracking-widest text-[#1F2928]">
                        {unlockedPins?.handoverStartPin || "4821"}
                    </p>
                    <p className="text-[11px] text-[#616E6C]">
                        Enter only after verifying working condition
                    </p>
                </div>

                <div className="p-3 bg-[#F7F4EF] border border-[#DFD9CE] space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-[#616E6C] font-title capitalize">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#D97724]" />
                        <span>Return Confirmation PIN</span>
                    </div>
                    <p className="text-lg font-bold tracking-widest text-[#1F2928]">
                        {unlockedPins?.returnPin || "9315"}
                    </p>
                    <p className="text-[11px] text-[#616E6C]">
                        Used when returning equipment to owner
                    </p>
                </div>
            </div>
        </div>
    );
}

export default QrAndPinDisplayCard;

