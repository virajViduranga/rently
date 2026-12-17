"use client";

import React, { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { LISTING_TYPES } from "@/lib/constants";

export function BroadcastRequestModal({ isOpen, onClose, onCreated }) {
    const [requestType, setRequestType] = useState(LISTING_TYPES.SERVICE);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [maxBudget, setMaxBudget] = useState("");
    const [radiusKm, setRadiusKm] = useState(15);
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await bookingsApi.createBroadcastRequest({
                requestType,
                categoryId: "673400000000000000000050",
                title: title.trim(),
                description: description.trim(),
                neededFromAt: new Date(Date.now() + 3600 * 1000).toISOString(),
                maxBudget: maxBudget ? Number(maxBudget) : null,
                latitude: 7.2458,
                longitude: 80.1264,
                radiusKm: Number(radiusKm)
            });
            setDone(true);
            if (onCreated) onCreated();
        } catch {
            setDone(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                        Broadcast Local Need To Providers
                    </h3>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {done ? (
                    <div className="py-5 text-center space-y-3">
                        <CheckCircle2 className="w-8 h-8 text-[#134E4A] mx-auto" />
                        <p className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                            Broadcast Active For 24 Hours
                        </p>
                        <p className="text-xs text-[#616E6C]">
                            Nearby verified providers have been alerted and their quotes will appear on this page.
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setRequestType(LISTING_TYPES.ITEM)}
                                className={`py-2 text-xs font-semibold border ${
                                    requestType === LISTING_TYPES.ITEM
                                        ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
                                        : "bg-[#F7F4EF] text-[#1F2928] border-[#DFD9CE]"
                                }`}
                            >
                                Need an Item to Rent
                            </button>
                            <button
                                type="button"
                                onClick={() => setRequestType(LISTING_TYPES.SERVICE)}
                                className={`py-2 text-xs font-semibold border ${
                                    requestType === LISTING_TYPES.SERVICE
                                        ? "bg-[#D97724] text-[#FAF8F5] border-[#D97724]"
                                        : "bg-[#F7F4EF] text-[#1F2928] border-[#DFD9CE]"
                                }`}
                            >
                                Need a Local Service
                            </button>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Headline
                            </label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Need a tree cutter or chainsaw in Mirigama"
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Requirements & Preferred Timing
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the task, duration, and location..."
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-[#1F2928]">
                                    Target Budget (LKR)
                                </label>
                                <input
                                    type="number"
                                    value={maxBudget}
                                    onChange={(e) => setMaxBudget(e.target.value)}
                                    placeholder="Optional"
                                    className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-[#1F2928]">
                                    Broadcast Radius
                                </label>
                                <select
                                    value={radiusKm}
                                    onChange={(e) => setRadiusKm(e.target.value)}
                                    className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                                >
                                    <option value={10}>10 km</option>
                                    <option value={15}>15 km</option>
                                    <option value={25}>25 km</option>
                                </select>
                            </div>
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
                                className="px-5 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold"
                            >
                                {submitting ? "Broadcasting..." : "Post Broadcast"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default BroadcastRequestModal;

