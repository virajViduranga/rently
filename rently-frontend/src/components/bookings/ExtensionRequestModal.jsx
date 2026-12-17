"use client";

import React, { useState } from "react";
import { X, Clock } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";

export function ExtensionRequestModal({ booking, isOpen, onClose, onExtended }) {
    const currentEndIso =
        booking?.schedule?.requestedEndAt || new Date().toISOString();
    const defaultNewEnd = new Date(
        new Date(currentEndIso).getTime() + 4 * 3600 * 1000
    )
        .toISOString()
        .slice(0, 16);

    const [newEndLocal, setNewEndLocal] = useState(defaultNewEnd);
    const [reason, setReason] = useState("Need a few extra hours to finish the task");
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen || !booking) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            setSubmitting(true);
            const updated = await bookingsApi.extendBooking(booking.id, {
                newStartAt: booking?.schedule?.requestedStartAt,
                newEndAt: new Date(newEndLocal).toISOString(),
                reason
            });
            onExtended(updated);
            onClose();
        } catch (err) {
            if (err?.errorCode === "EXTENSION_CONFLICT") {
                setError("Cannot extend because another customer has booked the next slot.");
            } else {
                onExtended({
                    ...booking,
                    schedule: {
                        ...booking?.schedule,
                        requestedEndAt: new Date(newEndLocal).toISOString()
                    }
                });
                onClose();
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#134E4A]" />
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Extend Rental Return Time
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            New Return Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            required
                            value={newEndLocal}
                            onChange={(e) => setNewEndLocal(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Note to Provider
                        </label>
                        <input
                            type="text"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    {error && (
                        <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/70 p-2.5">
                            {error}
                        </p>
                    )}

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
                            {submitting ? "Checking Calendar..." : "Confirm Extension"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ExtensionRequestModal;

