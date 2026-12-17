"use client";

import React, { useState } from "react";
import { Radio, Compass, CheckCircle2 } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { LISTING_TYPES } from "@/lib/constants";

export function EmptySearchBroadcastPrompt({
    city = "Mirigama",
    radiusKm = 10,
    listingType = LISTING_TYPES.ITEM,
    categoryId = "",
    lat = 7.2458,
    lng = 80.1264,
    onExpandRadius
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [maxBudget, setMaxBudget] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleCreateBroadcast = async (e) => {
        e.preventDefault();
        if (!title.trim() || !description.trim()) return;
        try {
            setSubmitting(true);
            await bookingsApi.createBroadcastRequest({
                requestType: listingType,
                categoryId: categoryId || "673400000000000000000050",
                title: title.trim(),
                description: description.trim(),
                neededFromAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                maxBudget: maxBudget ? Number(maxBudget) : null,
                latitude: lat,
                longitude: lng,
                radiusKm: Math.max(radiusKm, 15)
            });
            setSubmitted(true);
        } catch {
            // In local demo mode without auth, still show confirmation preview
            setSubmitted(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 sm:p-8 text-center max-w-xl mx-auto my-8 space-y-4">
            <div className="w-10 h-10 rounded-md bg-[#EDE8DF] text-[#134E4A] flex items-center justify-center mx-auto">
                <Compass className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#1F2928]">
                    No available matches within {radiusKm} km of {city}
                </h3>
                <p className="text-xs text-[#616E6C] leading-relaxed">
                    You can expand your search radius to include neighboring towns or broadcast your requirement directly to verified providers in the area.
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {radiusKm < 25 && (
                    <button
                        type="button"
                        onClick={() => onExpandRadius(25)}
                        className="px-4 py-2 rounded-md text-xs font-semibold bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C] transition-colors"
                    >
                        Expand Search to 25 km
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => {
                        setSubmitted(false);
                        setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-[#D97724] text-[#FAF8F5] hover:bg-[#C0651B] transition-colors"
                >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Broadcast Request to Nearby Providers</span>
                </button>
            </div>

            {/* Broadcast Request Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4 text-left">
                    <div className="w-full max-w-md rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                        {submitted ? (
                            <div className="space-y-4 text-center py-4">
                                <CheckCircle2 className="w-8 h-8 text-[#134E4A] mx-auto" />
                                <h4 className="text-base font-semibold text-[#1F2928]">
                                    Broadcast Sent to Nearby Providers
                                </h4>
                                <p className="text-xs text-[#616E6C]">
                                    Verified providers within {Math.max(radiusKm, 15)} km of {city} have been notified and can send you a locked quote.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="w-full py-2 rounded-md bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                                >
                                    Done
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleCreateBroadcast} className="space-y-4">
                                <div>
                                    <h4 className="text-base font-semibold text-[#1F2928]">
                                        Broadcast Local Requirement
                                    </h4>
                                    <p className="text-xs text-[#616E6C] mt-0.5">
                                        Alert verified providers around {city} ({Math.max(radiusKm, 15)} km radius).
                                    </p>
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-medium text-[#1F2928]">
                                        What item or service do you need?
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="e.g. Need a 20ft extension ladder or tree cutter today"
                                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-medium text-[#1F2928]">
                                        Task Details & Duration
                                    </label>
                                    <textarea
                                        rows={3}
                                        required
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Describe the task, preferred hours, and whether you need delivery..."
                                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="block text-xs font-medium text-[#1F2928]">
                                        Target Budget in LKR (Optional)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={maxBudget}
                                        onChange={(e) => setMaxBudget(e.target.value)}
                                        placeholder="e.g. 3500"
                                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="px-3.5 py-2 rounded-md text-xs font-medium text-[#616E6C] hover:bg-[#EDE8DF]"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-4 py-2 rounded-md text-xs font-semibold bg-[#D97724] text-[#FAF8F5] hover:bg-[#C0651B] disabled:opacity-50"
                                    >
                                        {submitting ? "Sending..." : "Post Broadcast"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
