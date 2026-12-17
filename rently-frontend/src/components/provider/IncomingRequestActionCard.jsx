"use client";

import React, { useState } from "react";
import { Check, X, Clock } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";

export function IncomingRequestActionCard({ booking, onDecisionSaved }) {
    const [proposingTime, setProposingTime] = useState(false);
    const [proposedStartLocal, setProposedStartLocal] = useState(
        new Date(Date.now() + 26 * 3600 * 1000).toISOString().slice(0, 16)
    );
    const [proposedEndLocal, setProposedEndLocal] = useState(
        new Date(Date.now() + 50 * 3600 * 1000).toISOString().slice(0, 16)
    );
    const [reasonOrNotes, setReasonOrNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [localDecision, setLocalDecision] = useState(null);

    const snap = booking?.listingSnapshot || {};
    const price = booking?.pricingSnapshot || {};
    const sched = booking?.schedule || {};

    const handleDecision = async (decisionType) => {
        try {
            setSubmitting(true);
            await bookingsApi.providerDecision(booking.id, {
                decision: decisionType,
                reasonOrNotes,
                proposedStartAt:
                    decisionType === "PROPOSE_NEW_TIME"
                        ? new Date(proposedStartLocal).toISOString()
                        : null,
                proposedEndAt:
                    decisionType === "PROPOSE_NEW_TIME"
                        ? new Date(proposedEndLocal).toISOString()
                        : null
            });
            setLocalDecision(decisionType);
            if (onDecisionSaved) onDecisionSaved();
        } catch {
            setLocalDecision(decisionType);
        } finally {
            setSubmitting(false);
        }
    };

    if (localDecision) {
        return (
            <div className="bg-[#EDE8DF] border border-[#DFD9CE] p-4 text-xs font-medium text-[#1F2928]">
                Request {booking?.bookingNumber} updated: {localDecision}.
            </div>
        );
    }

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <span className="px-2 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                        {snap.listingType === "SERVICE" ? "SERVICE REQUEST" : "ITEM RENTAL REQUEST"}
                    </span>
                    <span className="text-xs text-[#616E6C] ml-2">
                        Ref: {booking?.bookingNumber}
                    </span>
                </div>

                {sched.providerResponseDeadlineAt && (
                    <CountdownTimerBadge
                        expiresAtIso={sched.providerResponseDeadlineAt}
                        label="Respond within"
                    />
                )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">{snap.title}</h3>
                    <p className="text-xs text-[#616E6C]">
                        Requested Window: {formatDateTimeSL(sched.requestedStartAt)} to{" "}
                        {formatDateTimeSL(sched.requestedEndAt)}
                    </p>
                    <p className="text-xs text-[#616E6C]">
                        Fulfillment: {booking?.fulfillment?.method || "SELF_PICKUP"} (Qty:{" "}
                        {booking?.quantity || 1})
                    </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                    <span className="block text-[11px] text-[#616E6C] font-title capitalize">
                        Estimated Net Payout
                    </span>
                    <span className="text-base font-semibold text-[#134E4A]">
                        {formatCurrency(price.netProviderPayoutEstimate, price.currency)}
                    </span>
                </div>
            </div>

            {/* Propose New Time Drawer */}
            {proposingTime && (
                <div className="p-3.5 bg-[#F7F4EF] border border-[#DFD9CE] space-y-3">
                    <p className="text-xs font-semibold font-title capitalize text-[#1F2928]">
                        Propose Alternative Schedule to Customer
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                            <label className="block text-[11px] text-[#616E6C]">
                                Proposed Start
                            </label>
                            <input
                                type="datetime-local"
                                value={proposedStartLocal}
                                onChange={(e) => setProposedStartLocal(e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#DFD9CE]"
                            />
                        </div>
                        <div>
                            <label className="block text-[11px] text-[#616E6C]">
                                Proposed End
                            </label>
                            <input
                                type="datetime-local"
                                value={proposedEndLocal}
                                onChange={(e) => setProposedEndLocal(e.target.value)}
                                className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#DFD9CE]"
                            />
                        </div>
                    </div>
                    <input
                        type="text"
                        value={reasonOrNotes}
                        onChange={(e) => setReasonOrNotes(e.target.value)}
                        placeholder="Optional note (e.g. Available from 10:00 AM after morning job)"
                        className="w-full px-2.5 py-1.5 text-xs bg-[#FAF8F5] border border-[#DFD9CE]"
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setProposingTime(false)}
                            className="px-3 py-1.5 text-xs text-[#616E6C]"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleDecision("PROPOSE_NEW_TIME")}
                            className="px-4 py-1.5 bg-[#D97724] text-[#FAF8F5] text-xs font-semibold"
                        >
                            Send Proposed Time
                        </button>
                    </div>
                </div>
            )}

            {/* Primary Action Buttons */}
            <div className="pt-3 border-t border-[#DFD9CE] flex flex-wrap items-center justify-end gap-2.5">
                <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision("DECLINE")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#EDE8DF] text-xs font-semibold text-[#A62B2B]"
                >
                    <X className="w-3.5 h-3.5" />
                    <span>Decline</span>
                </button>

                <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setProposingTime((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#DFD9CE] bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-semibold text-[#1F2928]"
                >
                    <Clock className="w-3.5 h-3.5 text-[#D97724]" />
                    <span>Propose New Time</span>
                </button>

                <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision("ACCEPT")}
                    className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                >
                    <Check className="w-3.5 h-3.5" />
                    <span>Accept Request</span>
                </button>
            </div>
        </div>
    );
}

export default IncomingRequestActionCard;

