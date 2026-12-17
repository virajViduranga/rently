"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";

export function OffPlatformLeakWarningBanner({ visible = false }) {
    if (!visible) return null;

    return (
        <div className="bg-[#FDECCE] border-b border-[#DFD9CE] px-4 py-3 flex items-start gap-2.5 text-xs text-[#9A5B13]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
                <p className="font-semibold font-title capitalize text-[#1F2928]">
                    Keep Payments & Contact Inside Rently Escrow
                </p>
                <p className="text-[#616E6C]">
                    Sharing phone numbers or bank accounts before booking confirmation voids Rently Escrow and Security Deposit protection. Exact pickup addresses and PINs unlock automatically once Escrow is authorized.
                </p>
            </div>
        </div>
    );
}

export default OffPlatformLeakWarningBanner;

