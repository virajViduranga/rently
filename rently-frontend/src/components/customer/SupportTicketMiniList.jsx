"use client";

import React from "react";
import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

export function SupportTicketMiniList({ tickets = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-[#134E4A]" />
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        Support & Dispute Assistance
                    </h3>
                </div>
                <Link
                    href="/support"
                    className="text-xs font-semibold text-[#134E4A] hover:underline"
                >
                    Open New Ticket
                </Link>
            </div>

            {tickets.length === 0 ? (
                <p className="text-xs text-[#616E6C]">
                    No active support tickets or disputes. All your transactions are running smoothly.
                </p>
            ) : (
                <div className="divide-y divide-[#DFD9CE]">
                    {tickets.map((t) => (
                        <div
                            key={t.id || t.ticketNumber}
                            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
                        >
                            <div>
                                <p className="font-semibold text-[#1F2928]">{t.subject}</p>
                                <p className="text-[#616E6C] mt-0.5">
                                    Ticket {t.ticketNumber} — Opened {formatDateTimeSL(t.createdAt, false)}
                                </p>
                            </div>
                            <span className="px-2.5 py-1 bg-[#EDE8DF] text-[#1F2928] font-medium font-title capitalize shrink-0">
                                {t.status}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default SupportTicketMiniList;

