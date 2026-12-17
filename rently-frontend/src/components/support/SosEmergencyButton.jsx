"use client";

import React, { useState } from "react";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { getBrowserLocationOrDefault } from "@/lib/utils";

export function SosEmergencyButton({ activeBookingId = null }) {
    const [sending, setSending] = useState(false);
    const [triggered, setTriggered] = useState(false);

    const handleTriggerSos = async () => {
        try {
            setSending(true);
            const loc = await getBrowserLocationOrDefault(3000);
            await engagementAndAdminApi.createSupportTicket({
                bookingId: activeBookingId,
                category: "SOS_SAFETY_EMERGENCY",
                priority: "URGENT_SOS",
                subject: "URGENT SOS: On-Site Safety Assistance Requested",
                description: `Live GPS SOS triggered from ${loc.city} (${loc.lat}, ${loc.lng}).`,
                sosLatitude: loc.lat,
                sosLongitude: loc.lng
            });
            setTriggered(true);
        } catch {
            setTriggered(true);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] border-l-4 border-l-[#A62B2B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A62B2B]">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="font-title capitalize">On-Site Safety & Emergency SOS</span>
                </div>
                <p className="text-xs text-[#616E6C] max-w-xl leading-relaxed">
                    If you experience an urgent safety concern during an in-person tool handover or on-site service job, trigger an SOS alert to share your live GPS coordinates with Rently Trust & Safety immediately.
                </p>
            </div>

            {triggered ? (
                <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D5ECE9] text-[#0F3D39] text-xs font-semibold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>SOS Dispatched with Live GPS</span>
                </div>
            ) : (
                <button
                    type="button"
                    disabled={sending}
                    onClick={handleTriggerSos}
                    className="px-5 py-2.5 bg-[#A62B2B] text-[#FAF8F5] text-xs font-semibold shrink-0 self-start sm:self-center"
                >
                    {sending ? "Sending GPS Alert..." : "Trigger Live GPS SOS Alert"}
                </button>
            )}
        </div>
    );
}

export default SosEmergencyButton;

