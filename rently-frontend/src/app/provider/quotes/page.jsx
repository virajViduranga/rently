"use client";

import React, { useState, Suspense } from "react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { CustomerTaskPhotoViewer } from "@/components/provider/CustomerTaskPhotoViewer";
import { ItemizedQuoteBuilderModal } from "@/components/provider/ItemizedQuoteBuilderModal";
import { formatDateTimeSL, formatCurrency } from "@/lib/utils";

const INITIAL_PROVIDER_QUOTES = [
    {
        id: "qt-prov-1",
        scopeSummary:
            "Customer request: Need 2 overhanging mango branches cut safely away from roof tiles in Mirigama.",
        taskPhotosFromCustomer: [
            "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80"
        ],
        proposedStartAt: "2026-11-22T09:00:00Z",
        status: "REQUESTED",
        totalAmount: null
    }
];

function ProviderQuotesContent() {
    const [quotes, setQuotes] = useState(INITIAL_PROVIDER_QUOTES);
    const [activeQuote, setActiveQuote] = useState(null);

    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            Incoming Service Quote Inquiries
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Inspect customer task photos and send itemized estimates that lock into Escrow upon acceptance.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {quotes.map((q) => (
                            <div
                                key={q.id}
                                className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                                        Status: {q.status}
                                    </span>
                                    <span className="text-xs text-[#616E6C]">
                                        Preferred Date: {formatDateTimeSL(q.proposedStartAt)}
                                    </span>
                                </div>

                                <p className="text-sm text-[#1F2928]">{q.scopeSummary}</p>

                                <CustomerTaskPhotoViewer photos={q.taskPhotosFromCustomer} />

                                <div className="pt-3 border-t border-[#DFD9CE] flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#134E4A]">
                                        {q.totalAmount
                                            ? `Quoted Total: ${formatCurrency(q.totalAmount, "LKR")}`
                                            : "Awaiting your itemized estimate"}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => setActiveQuote(q)}
                                        className="px-4 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold"
                                    >
                                        {q.status === "SENT"
                                            ? "Revise Itemized Quote"
                                            : "Build & Send Quote"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <ItemizedQuoteBuilderModal
                    quoteRequest={activeQuote}
                    isOpen={Boolean(activeQuote)}
                    onClose={() => setActiveQuote(null)}
                    onQuoteSent={(updated) =>
                        setQuotes((prev) =>
                            prev.map((item) => (item.id === updated.id ? updated : item))
                        )
                    }
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function ProviderQuotesPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderQuotesContent />
        </Suspense>
    );
}

