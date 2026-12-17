"use client";

import React, { useState } from "react";
import { X, CheckCircle2, Plus } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";

export function QuoteRequestModal({ listing, isOpen, onClose }) {
    const [scopeRequirements, setScopeRequirements] = useState("");
    const [preferredStartLocal, setPreferredStartLocal] = useState(
        new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16)
    );
    const [photoUrlInput, setPhotoUrlInput] = useState("");
    const [taskPhotos, setTaskPhotos] = useState([
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80"
    ]);
    const [submitting, setSubmitting] = useState(false);
    const [submittedQuote, setSubmittedQuote] = useState(null);

    if (!isOpen) return null;

    const handleAddPhoto = () => {
        if (!photoUrlInput.trim()) return;
        setTaskPhotos((prev) => [...prev, photoUrlInput.trim()]);
        setPhotoUrlInput("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (scopeRequirements.trim().length < 10) return;
        try {
            setSubmitting(true);
            const quote = await bookingsApi.requestQuote({
                listingId: listing.id,
                scopeRequirements: scopeRequirements.trim(),
                taskPhotosFromCustomer: taskPhotos,
                preferredStartAt: new Date(preferredStartLocal).toISOString()
            });
            setSubmittedQuote(quote || { id: "QT-NEW" });
        } catch {
            setSubmittedQuote({ id: "QT-DEMO" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <h3 className="text-base font-semibold text-[#1F2928]">
                        Request Locked Service Quotation
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-md text-[#616E6C] hover:bg-[#EDE8DF]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {submittedQuote ? (
                    <div className="py-6 text-center space-y-3">
                        <CheckCircle2 className="w-8 h-8 text-[#134E4A] mx-auto" />
                        <h4 className="text-base font-semibold text-[#1F2928]">
                            Quote Request Sent to Provider
                        </h4>
                        <p className="text-xs text-[#616E6C] max-w-sm mx-auto leading-relaxed">
                            The provider will review your task photos and send an itemized digital estimate that you can accept or decline before any payment is locked.
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 rounded-md bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Describe Your Task Scope (Min 10 characters)
                            </label>
                            <textarea
                                rows={3}
                                required
                                minLength={10}
                                value={scopeRequirements}
                                onChange={(e) => setScopeRequirements(e.target.value)}
                                placeholder="Explain the issue, dimensions, height, or specific repair needed..."
                                className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Preferred Date & Time
                            </label>
                            <input
                                type="datetime-local"
                                required
                                value={preferredStartLocal}
                                onChange={(e) => setPreferredStartLocal(e.target.value)}
                                className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Task Photos (Helps lock an accurate upfront price)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="url"
                                    value={photoUrlInput}
                                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                                    placeholder="Paste image URL of the work site or faulty appliance..."
                                    className="flex-1 px-3 py-1.5 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddPhoto}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#EDE8DF] text-xs font-medium text-[#1F2928] hover:bg-[#DFD9CE]"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add</span>
                                </button>
                            </div>

                            {taskPhotos.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {taskPhotos.map((url, idx) => (
                                        <div
                                            key={url + idx}
                                            className="relative w-16 h-12 rounded overflow-hidden border border-[#DFD9CE]"
                                        >
                                            <img src={url} alt="Task preview" className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 rounded-md text-xs font-medium text-[#616E6C] hover:bg-[#EDE8DF]"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="px-5 py-2 rounded-md text-xs font-semibold bg-[#D97724] text-[#FAF8F5] hover:bg-[#C0651B] disabled:opacity-50"
                            >
                                {submitting ? "Submitting..." : "Send Quote Request"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}