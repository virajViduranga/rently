"use client";

import React, { useState, Suspense } from "react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { EarningsWalletCard } from "@/components/provider/EarningsWalletCard";
import { PayoutHistoryTable } from "@/components/provider/PayoutHistoryTable";
import { EscrowLedgerTimeline } from "@/components/provider/EscrowLedgerTimeline";
import { BankPayoutForm } from "@/components/onboarding/BankPayoutForm";

const FALLBACK_PAYOUTS = [
    {
        id: "pay-1",
        payoutType: "STANDARD_EARNINGS",
        grossAmount: 1800,
        platformCommission: 180,
        netPayoutAmount: 1620,
        currency: "LKR",
        status: "PAID",
        createdAt: "2026-11-15T14:00:00Z"
    },
    {
        id: "pay-2",
        payoutType: "DAMAGE_CLAIM_SETTLEMENT",
        grossAmount: 5300,
        platformCommission: 180,
        netPayoutAmount: 5120,
        currency: "LKR",
        status: "QUEUED",
        createdAt: "2026-11-17T10:30:00Z"
    }
];

const FALLBACK_LEDGERS = [
    {
        id: "led-1",
        entryType: "ESCROW_LOCK",
        debitAccount: "CUSTOMER_PAYMENT_GATEWAY",
        creditAccount: "PLATFORM_ESCROW_HOLD",
        amount: 1800,
        currency: "LKR",
        createdAt: "2026-11-18T07:35:00Z"
    },
    {
        id: "led-2",
        entryType: "DEPOSIT_LOCK",
        debitAccount: "CUSTOMER_PAYMENT_GATEWAY",
        creditAccount: "PLATFORM_DEPOSIT_ESCROW",
        amount: 8000,
        currency: "LKR",
        createdAt: "2026-11-18T07:35:00Z"
    }
];

function ProviderEarningsContent() {
    const [bankValues, setBankValues] = useState({
        bankName: "Sampath Bank",
        branchCode: "042",
        accountHolderName: "N. Jayasinghe",
        accountNumber: "****4829"
    });

    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            Earnings, Payouts & Escrow Ledger
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Track settled earnings, queued payouts, and double-entry escrow accounting.
                        </p>
                    </div>

                    <EarningsWalletCard />

                    <PayoutHistoryTable payouts={FALLBACK_PAYOUTS} />

                    <EscrowLedgerTimeline entries={FALLBACK_LEDGERS} />

                    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                        <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                            Designated Bank Payout Account
                        </h3>
                        <BankPayoutForm
                            values={bankValues}
                            onChange={(partial) =>
                                setBankValues((prev) => ({ ...prev, ...partial }))
                            }
                        />
                    </div>
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function ProviderEarningsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderEarningsContent />
        </Suspense>
    );
}

