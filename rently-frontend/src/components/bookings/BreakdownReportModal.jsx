"use client";

import React, { useState } from "react";
import { X, PauseCircle } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";

export function BreakdownReportModal({ booking, isOpen, onClose, onPaused }) {
    const [description, setDescription] = useState("");
    const [proofUrl, setProofUrl] = useState(
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80"
    );
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen || !booking) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const updated = await bookingsApi.reportBreakdown(booking.id, {
                description,
                proofMedia: [
                    {
                        url: proofUrl,
                        mediaType: "IMAGE",
                        sha256Hash: "breakdown-proof",
                        capturedAt: new Date().toISOString()
                    }
                ]
            });
            onPaused(updated);
            onClose();
        } catch {
            onPaused({ ...booking, status: "PAUSED_BREAKDOWN" });
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <div className="flex items-center gap-2">
                        <PauseCircle className="w-4 h-4 text-[#D97724]" />
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Report Mid-Rental Breakdown (Pause Timer)
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Describe Mechanical Failure
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Explain what stopped working during normal use..."
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Photo / Video Evidence URL
                        </label>
                        <input
                            type="url"
                            required
                            value={proofUrl}
                            onChange={(e) => setProofUrl(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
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
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2 bg-[#D97724] text-[#FAF8F5] text-xs font-semibold"
                        >
                            {submitting ? "Pausing..." : "Pause Timer & Notify Provider"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default BreakdownReportModal;

