"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";

export function FailedFieldRetryBanner({ failedFields = [], onRetryField }) {
    if (!Array.isArray(failedFields) || failedFields.length === 0) return null;

    return (
        <div className="rounded-lg bg-[#FDECCE] border border-[#DFD9CE] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold font-title capitalize text-[#9A5B13]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Action Needed On Specific Verification Document Field(s)</span>
            </div>
            <p className="text-xs text-[#1F2928]">
                Your other onboarding details are saved. Please re-upload only the highlighted field below:
            </p>
            <div className="space-y-2 pt-1">
                {failedFields.map((item) => (
                    <div
                        key={item.field}
                        className="flex items-center justify-between gap-2 bg-[#FAF8F5] p-2.5 rounded border border-[#DFD9CE] text-xs"
                    >
                        <div>
                            <span className="font-semibold text-[#1F2928]">{item.field}: </span>
                            <span className="text-[#616E6C]">{item.message}</span>
                        </div>
                        {onRetryField && (
                            <button
                                type="button"
                                onClick={() => onRetryField(item.field)}
                                className="px-3 py-1 rounded bg-[#D97724] text-[#FAF8F5] font-semibold shrink-0"
                            >
                                Re-upload Field
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default FailedFieldRetryBanner;

