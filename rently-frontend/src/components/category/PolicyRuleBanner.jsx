"use client";

import React from "react";
import { ShieldCheck, Camera, Clock } from "lucide-react";

export function PolicyRuleBanner({ policyRules, categoryType }) {
    if (!policyRules) return null;

    return (
        <div className="rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#134E4A] shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs font-semibold text-[#1F2928]">
                        Verification Standard
                    </p>
                    <p className="text-xs text-[#616E6C] mt-0.5">
                        Providers verified to{" "}
                        {policyRules.minKycTierForProvider === "TIER_2_NIC_SELFIE"
                            ? "National ID & Live Selfie"
                            : "Verified Contact"}{" "}
                        tier
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-[#134E4A] shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs font-semibold text-[#1F2928]">
                        {categoryType === "ITEM"
                            ? "Handover Condition Proof"
                            : "Before & After Job Proof"}
                    </p>
                    <p className="text-xs text-[#616E6C] mt-0.5">
                        {policyRules.requiresMandatoryConditionPhotos
                            ? "Mandatory timestamped photos required before timer starts"
                            : "Standard photo documentation supported"}
                    </p>
                </div>
            </div>

            <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D97724] shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs font-semibold text-[#1F2928]">
                        Turnaround & Deposit Protection
                    </p>
                    <p className="text-xs text-[#616E6C] mt-0.5">
                        {policyRules.defaultTurnaroundBufferMinutes || 60} min preparation buffer between bookings
                    </p>
                </div>
            </div>
        </div>
    );
}
