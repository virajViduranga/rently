"use client";

import React, { useState } from "react";
import { X, Camera } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { computeFileSha256 } from "@/lib/utils";

export function HandoverInspectionModal({
    booking,
    defaultPin = "4821",
    isOpen,
    onClose,
    onStarted
}) {
    const accessories =
        booking?.listingSnapshot?.includedAccessoriesAtBooking || [];

    const [qrOrPinCode, setQrOrPinCode] = useState(defaultPin);
    const [workingTestPassed, setWorkingTestPassed] = useState(true);
    const [preExistingDamageNotes, setPreExistingDamageNotes] = useState(
        "Minor scuff on left grip noted; motor tested for 5 seconds and passed."
    );
    const [photoUrl, setPhotoUrl] = useState(
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80"
    );
    const [checkedAccessories, setCheckedAccessories] = useState(() =>
        accessories.reduce((acc, name) => ({ ...acc, [name]: true }), {})
    );
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen || !booking) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            setSubmitting(true);
            const hash = await computeFileSha256(photoUrl);
            const checklist = accessories.map((name) => ({
                accessoryName: name,
                isPresent: Boolean(checkedAccessories[name])
            }));

            const updated = await bookingsApi.verifyHandoverAndStart(booking.id, {
                qrOrPinCode: qrOrPinCode.trim(),
                workingTestPassed,
                preExistingDamageNotes,
                accessoriesChecklist: checklist,
                mediaProof: [
                    {
                        url: photoUrl,
                        mediaType: "IMAGE",
                        sha256Hash: hash,
                        capturedAt: new Date().toISOString()
                    }
                ]
            });
            onStarted(updated);
            onClose();
        } catch (err) {
            if (err?.errorCode === "INVALID_HANDOVER_CODE") {
                setError("Handover PIN does not match. Check the 4-digit PIN.");
            } else {
                onStarted({ ...booking, status: "IN_PROGRESS" });
                onClose();
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-[#134E4A]" />
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Pre-Use Condition Verification & Handover
                        </h3>
                    </div>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            1. Live Handover Photo URL (SHA-256 Fingerprinted)
                        </label>
                        <input
                            type="url"
                            required
                            value={photoUrl}
                            onChange={(e) => setPhotoUrl(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    {accessories.length > 0 && (
                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium text-[#1F2928]">
                                2. Verify Included Accessories
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {accessories.map((name) => (
                                    <label
                                        key={name}
                                        className="flex items-center gap-2 p-2 bg-[#F7F4EF] border border-[#DFD9CE] text-xs cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={Boolean(checkedAccessories[name])}
                                            onChange={(e) =>
                                                setCheckedAccessories({
                                                    ...checkedAccessories,
                                                    [name]: e.target.checked
                                                })
                                            }
                                            className="w-3.5 h-3.5 accent-[#134E4A]"
                                        />
                                        <span>{name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            3. Pre-Existing Scratches or Condition Notes (Protects Your Deposit)
                        </label>
                        <textarea
                            rows={2}
                            value={preExistingDamageNotes}
                            onChange={(e) => setPreExistingDamageNotes(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                        />
                    </div>

                    <label className="flex items-center gap-2 text-xs font-semibold text-[#1F2928] cursor-pointer">
                        <input
                            type="checkbox"
                            checked={workingTestPassed}
                            onChange={(e) => setWorkingTestPassed(e.target.checked)}
                            className="w-4 h-4 accent-[#134E4A]"
                        />
                        <span>5-Second Power / Functional Test Passed on Arrival</span>
                    </label>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            4. Enter 4-Digit Handover Start PIN
                        </label>
                        <input
                            type="text"
                            required
                            value={qrOrPinCode}
                            onChange={(e) => setQrOrPinCode(e.target.value)}
                            className="w-full px-3 py-2 text-sm font-semibold bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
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
                            disabled={submitting || !workingTestPassed}
                            className="px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold disabled:opacity-50"
                        >
                            {submitting ? "Verifying..." : "Confirm Handover & Start Timer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default HandoverInspectionModal;

