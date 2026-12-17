"use client";

import React from "react";

const STATUS_MAP = {
    PUBLISHED: { label: "Published (Live)", bg: "bg-[#D5ECE9] text-[#0F3D39]" },
    DRAFT: { label: "Draft", bg: "bg-[#EDE8DF] text-[#1F2928]" },
    PENDING_MODERATION: { label: "Pending Moderation", bg: "bg-[#FDECCE] text-[#9A5B13]" },
    PAUSED_BY_PROVIDER: { label: "Paused (Active Bookings)", bg: "bg-[#EDE8DF] text-[#616E6C]" },
    HIDDEN_BY_MODERATOR: { label: "Hidden by Moderator", bg: "bg-[#FADBD8] text-[#A62B2B]" },
    ARCHIVED: { label: "Archived", bg: "bg-[#EDE8DF] text-[#616E6C]" }
};

export function PublicationStatusBadge({ status = "DRAFT" }) {
    const meta = STATUS_MAP[status] || STATUS_MAP.DRAFT;
    return (
        <span className={`inline-block px-2.5 py-0.5 text-xs font-semibold font-title capitalize ${meta.bg}`}>
            {meta.label}
        </span>
    );
}

export default PublicationStatusBadge;

