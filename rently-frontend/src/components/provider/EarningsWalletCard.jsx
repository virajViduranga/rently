"use client";

import React from "react";
import Link from "next/link";
import { Wallet, ArrowUpRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export function EarningsWalletCard({
    pendingEscrowBalance = 14800,
    availableForPayout = 32400,
    totalEarnedThisMonth = 86500
}) {
    return (
        <div className="bg-[#134E4A] text-[#F7F4EF] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D5ECE9]">
                    <Wallet className="w-4 h-4 text-[#D97724]" />
                    <span className="font-title capitalize">Provider Escrow & Payout Summary</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-1">
                    <div>
                        <span className="block text-xs text-[#D5ECE9]/80 font-title capitalize">
                            Locked In Active Escrow
                        </span>
                        <span className="text-xl font-semibold text-[#F7F4EF]">
                            {formatCurrency(pendingEscrowBalance, "LKR")}
                        </span>
                    </div>

                    <div>
                        <span className="block text-xs text-[#D5ECE9]/80 font-title capitalize">
                            Queued For Bank Payout
                        </span>
                        <span className="text-xl font-semibold text-[#D97724]">
                            {formatCurrency(availableForPayout, "LKR")}
                        </span>
                    </div>

                    <div>
                        <span className="block text-xs text-[#D5ECE9]/80 font-title capitalize">
                            Settled This Month
                        </span>
                        <span className="text-xl font-semibold text-[#F7F4EF]">
                            {formatCurrency(totalEarnedThisMonth, "LKR")}
                        </span>
                    </div>
                </div>
            </div>

            <Link
                href="/provider/earnings"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold self-start md:self-center shrink-0 transition-colors"
            >
                <span>Open Financial Ledger</span>
                <ArrowUpRight className="w-4 h-4" />
            </Link>
        </div>
    );
}

export default EarningsWalletCard;

