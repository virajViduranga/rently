"use client";

import React from "react";
import { Clock } from "lucide-react";

export function TurnaroundBufferBadge({ bufferMinutes = 60, unifiedSync = true }) {
    return (
        <div className="bg-[#EDE8DF] border border-[#DFD9CE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#134E4A] shrink-0" />
                <div>
                    <span className="font-semibold font-title capitalize text-[#1F2928]">
                        Automated Turnaround Buffer: {bufferMinutes} Minutes
                    </span>
                    <p className="text-[#616E6C] mt-0.5">
                        Rently automatically blocks {bufferMinutes} minutes after every rental return for cleaning, battery charging, and inspection.
                    </p>
                </div>
            </div>

            <span className="px-3 py-1 bg-[#D5ECE9] text-[#0F3D39] font-semibold font-title capitalize shrink-0 self-start sm:self-center">
                {unifiedSync ? "Unified Item + Service Sync Active" : "Standard Calendar"}
            </span>
        </div>
    );
}

export default TurnaroundBufferBadge;

