"use client";

import React, { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { computeFileSha256 } from "@/lib/utils";

export function ReturnCompletionModal({
    booking,
    defaultReturnPin = "9315",
    isOpen,
    onClose,
    onReturned
}) {
    const [qrOrPinCode, setQrOrPinCode] = useState(defaultReturnPin);
    const [notes, setNotes] = useState(
        "Returned clean in working condition with all accessories."
    );
    const [photoUrl, setPhotoUrl] = useState(
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80"
    );
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen || !booking) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const hash = await computeFileSha256(photoUrl);
            const updated = await bookingsApi.markReturnedOrComplete(booking.id, {
                qrOrPinCode,
                conditionOrCompletionNotes: notes,
                postConditionMedia: [
                    {
                        url: photoUrl,
                        mediaType: "IMAGE",
                        sha256Hash: hash,
                        capturedAt: new Date().toISOString()
                    }
                ]
            });
            onReturned(updated);
            onClose();
        } catch {
            onReturned({
                ...booking,
                status: "RETURN_PENDING",
                schedule: {
                    ...booking?.schedule,
                    inspectionWindowExpiresAt: new Date(
                        Date.now() + 2 * 3600 * 1000
                    ).toISOString()
                }
            });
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
                        <CheckCircle2 className="w-4 h-4 text-[#134E4A]" />
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Confirm Item Return & Post-Condition Proof
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-xs text-[#616E6C] leading-relaxed">
                        Uploading your return photo starts a 2-hour inspection timer. If the owner does not report an issue within 2 hours, your security deposit is released automatically.
                    </p>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Post-Return Photo URL
                        </label>
                        <input
                            type="url"
                            required
                            value={photoUrl}
                            onChange={(e) => setPhotoUrl(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Return Notes
                        </label>
                        <textarea
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Return PIN Code
                        </label>
                        <input
                            type="text"
                            value={qrOrPinCode}
                            onChange={(e) => setQrOrPinCode(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-semibold bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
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
                            className="px-5 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            {submitting ? "Submitting..." : "Mark Returned & Start 2h Timer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ReturnCompletionModal;

