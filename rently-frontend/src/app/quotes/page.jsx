"use client";

import React, { useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Radio } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { QuoteComparisonCard } from "@/components/quotes/QuoteComparisonCard";
import { BroadcastRequestModal } from "@/components/quotes/BroadcastRequestModal";
import { bookingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { FALLBACK_CUSTOMER_QUOTES } from "@/app/dashboard/customer/page";

function CustomerQuotesAndBroadcastsContent() {
    const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);

    const { data: fetchedQuotes, refetch } = useQuery({
        queryKey: queryKeys.myQuotes("CUSTOMER"),
        queryFn: () => bookingsApi.getMyQuotes("CUSTOMER")
    });

    const quotes =
        fetchedQuotes && fetchedQuotes.length > 0
            ? fetchedQuotes
            : FALLBACK_CUSTOMER_QUOTES;

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                Service Quotes & Broadcast Requests
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Compare itemized provider estimates and lock your service scope before paying into Escrow.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setBroadcastModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold self-start"
                        >
                            <Radio className="w-3.5 h-3.5" />
                            <span>Post New Broadcast Request</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        {quotes.map((quote) => (
                            <QuoteComparisonCard
                                key={quote.id}
                                quote={quote}
                                onStatusChanged={() => refetch()}
                            />
                        ))}
                    </div>
                </div>

                <BroadcastRequestModal
                    isOpen={broadcastModalOpen}
                    onClose={() => setBroadcastModalOpen(false)}
                    onCreated={() => refetch()}
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function CustomerQuotesAndBroadcastsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <CustomerQuotesAndBroadcastsContent />
        </Suspense>
    );
}

