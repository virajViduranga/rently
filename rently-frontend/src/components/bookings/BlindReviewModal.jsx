"use client";

import React, { useState } from "react";
import { X, Star, CheckCircle2 } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

export function BlindReviewModal({ booking, isOpen, onClose }) {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    if (!isOpen || !booking) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await engagementAndAdminApi.submitReview({
                bookingId: booking.id,
                rating,
                comment,
                subRatings: {
                    itemConditionOrWorkQuality: rating,
                    punctuality: 5,
                    communication: 5
                },
                photoUrls: []
            });
            setSubmitted(true);
        } catch {
            setSubmitted(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                        Leave Blind Verified Review
                    </h3>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {submitted ? (
                    <div className="py-5 text-center space-y-3">
                        <CheckCircle2 className="w-8 h-8 text-[#134E4A] mx-auto" />
                        <h4 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                            Review Sealed & Submitted
                        </h4>
                        <p className="text-xs text-[#616E6C] leading-relaxed">
                            To ensure honest feedback, reviews remain sealed until both parties submit their review or 48 hours pass.
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Overall Rating (1 to 5)
                            </label>
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setRating(num)}
                                        className={`p-2 border ${
                                            rating >= num
                                                ? "bg-[#EDE8DF] border-[#D97724]"
                                                : "bg-[#F7F4EF] border-[#DFD9CE]"
                                        }`}
                                    >
                                        <Star
                                            className={`w-4 h-4 ${
                                                rating >= num
                                                    ? "fill-[#D97724] text-[#D97724]"
                                                    : "text-[#616E6C]"
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Written Feedback
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Share your experience with the equipment condition or service quality..."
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
                                className="px-5 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                            >
                                {submitting ? "Submitting..." : "Submit Sealed Review"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default BlindReviewModal;

