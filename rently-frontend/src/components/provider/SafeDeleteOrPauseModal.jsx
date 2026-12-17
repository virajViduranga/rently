"use client";

import React from "react";
import { X, ShieldAlert } from "lucide-react";

export function SafeDeleteOrPauseModal({
    listing,
    isOpen,
    isProcessing = false,
    onClose,
    onConfirm
}) {
    if (!isOpen || !listing) return null;

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-[#D97724]" />
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Pause or Archive Listing
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="space-y-2 text-xs text-[#616E6C] leading-relaxed">
                    <p className="font-semibold font-title capitalize text-[#1F2928]">{listing.title}</p>
                    <p>
                        If this listing has upcoming or active bookings, Rently will safely switch it to{" "}
                        <span className="font-semibold text-[#1F2928]">PAUSED_BY_PROVIDER</span> so it is hidden from new searches while preserving existing customer bookings and escrow records.
                    </p>
                    <p>If there are no active bookings, it will be moved to Archived.</p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-xs font-medium text-[#616E6C]"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => onConfirm(listing.id)}
                        className="px-5 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold"
                    >
                        {isProcessing ? "Updating..." : "Confirm Pause / Archive"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SafeDeleteOrPauseModal;

