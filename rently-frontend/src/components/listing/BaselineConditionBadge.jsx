"use client";

import React from "react";
import { ShieldCheck, Camera } from "lucide-react";

const CONDITION_LABELS = {
    LIKE_NEW: "Like New Condition",
    GOOD: "Good Tested Condition",
    FAIR_TESTED: "Fair Working Condition"
};

export function BaselineConditionBadge({
    itemCondition = "GOOD",
    baselineConditionNotes,
    baselinePhotoCount = 0
}) {
    return (
        <div className="rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#134E4A] shrink-0" />
                    <span className="text-xs font-semibold text-[#1F2928]">
                        {CONDITION_LABELS[itemCondition] || "Verified Working Condition"}
                    </span>
                </div>

                {baselinePhotoCount > 0 && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#FAF8F5] border border-[#DFD9CE] text-xs font-medium text-[#1F2928]">
                        <Camera className="w-3.5 h-3.5 text-[#134E4A]" />
                        <span>{baselinePhotoCount} Baseline Inspection Photos</span>
                    </div>
                )}
            </div>

            {baselineConditionNotes && (
                <p className="text-xs text-[#616E6C] leading-relaxed">
                    Owner baseline note: {baselineConditionNotes}
                </p>
            )}
        </div>
    );
}
