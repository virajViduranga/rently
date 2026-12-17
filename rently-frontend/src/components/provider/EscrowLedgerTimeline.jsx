"use client";

import React from "react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";

export function EscrowLedgerTimeline({ entries = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div>
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    Double-Entry Escrow Accounting Trail
                </h3>
                <p className="text-xs text-[#616E6C] mt-0.5">
                    Immutable audit log of every escrow lock, deposit release, and payout credit.
                </p>
            </div>

            <div className="divide-y divide-[#DFD9CE] text-xs">
                {entries.map((entry, idx) => (
                    <div
                        key={entry.id || idx}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                    >
                        <div>
                            <span className="font-semibold font-title capitalize text-[#1F2928]">
                                {entry.entryType}
                            </span>
                            <p className="text-[#616E6C] mt-0.5">
                                Debit: {entry.debitAccount} → Credit: {entry.creditAccount}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="font-semibold text-[#134E4A] block">
                                {formatCurrency(entry.amount, entry.currency)}
                            </span>
                            <span className="text-[11px] text-[#616E6C]">
                                {formatDateTimeSL(entry.createdAt)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default EscrowLedgerTimeline;

