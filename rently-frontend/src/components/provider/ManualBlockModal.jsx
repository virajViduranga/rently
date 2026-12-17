"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { listingsApi } from "@/lib/apiEndpoints";

export function ManualBlockModal({ isOpen, onClose, onBlockCreated }) {
    const tomorrow = new Date(Date.now() + 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 16);
    const nextDay = new Date(Date.now() + 48 * 3600 * 1000)
        .toISOString()
        .slice(0, 16);

    const [startLocal, setStartLocal] = useState(tomorrow);
    const [endLocal, setEndLocal] = useState(nextDay);
    const [notes, setNotes] = useState("Personal off-day / tool maintenance");
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const created = await listingsApi.createManualCalendarBlock({
                listingId: null,
                startAt: new Date(startLocal).toISOString(),
                endAt: new Date(endLocal).toISOString(),
                notes
            });
            onBlockCreated(created);
            onClose();
        } catch {
            onBlockCreated({
                id: `blk-${Date.now()}`,
                blockType: "PROVIDER_PERSONAL_OFF",
                startAt: new Date(startLocal).toISOString(),
                endAt: new Date(endLocal).toISOString(),
                notes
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
                    <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                        Block Unavailable Dates
                    </h3>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Block Start Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            required
                            value={startLocal}
                            onChange={(e) => setStartLocal(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Block End Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            required
                            value={endLocal}
                            onChange={(e) => setEndLocal(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Reason / Note
                        </label>
                        <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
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
                            {submitting ? "Blocking..." : "Add Blackout Block"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ManualBlockModal;

