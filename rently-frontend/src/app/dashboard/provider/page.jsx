"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { KpiMetricStrip } from "@/components/provider/KpiMetricStrip";
import { EarningsWalletCard } from "@/components/provider/EarningsWalletCard";
import { IncomingRequestActionCard } from "@/components/provider/IncomingRequestActionCard";
import { UpcomingFulfillmentList } from "@/components/provider/UpcomingFulfillmentList";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { ROLES } from "@/lib/constants";
import { FALLBACK_CUSTOMER_BOOKINGS } from "@/app/dashboard/customer/page";

const FALLBACK_PENDING_REQUEST = {
    id: "bk-req-201",
    bookingNumber: "BK-20261118-2041",
    bookingType: "ITEM",
    status: "PENDING",
    quantity: 1,
    listingSnapshot: {
        title: "Sony Alpha A7 IV Full-Frame Camera + 24-70mm f/2.8 Lens Kit",
        listingType: "ITEM"
    },
    pricingSnapshot: {
        currency: "LKR",
        subtotalAmount: 13000,
        securityDepositAmount: 35000,
        netProviderPayoutEstimate: 11700
    },
    schedule: {
        requestedStartAt: "2026-11-21T08:00:00Z",
        requestedEndAt: "2026-11-23T08:00:00Z",
        providerResponseDeadlineAt: new Date(Date.now() + 95 * 60000).toISOString()
    },
    fulfillment: {
        method: "SELF_PICKUP"
    }
};

function ProviderOverviewContent() {
    const { data: dashboard, refetch } = useQuery({
        queryKey: queryKeys.providerDashboard,
        queryFn: () => engagementAndAdminApi.getProviderDashboard()
    });

    const pendingRequests =
        dashboard?.pendingApprovalRequests?.length > 0
            ? dashboard.pendingApprovalRequests
            : [FALLBACK_PENDING_REQUEST];

    const activeAndUpcoming =
        dashboard?.upcomingFulfillments?.length > 0 ||
        dashboard?.activeRentalsAndServices?.length > 0
            ? [
                ...(dashboard.upcomingFulfillments || []),
                ...(dashboard.activeRentalsAndServices || [])
            ]
            : FALLBACK_CUSTOMER_BOOKINGS;

    return (
        <RoleGuard
            requireAuth
            requireActiveProvider
            allowedRoles={[
                ROLES.INDIVIDUAL_ITEM_PROVIDER,
                ROLES.SERVICE_PROVIDER,
                ROLES.BUSINESS_PROVIDER
            ]}
        >
            <WorkspaceShellLayout>
                <div className="space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                Provider Command Center
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Respond to incoming requests, verify QR handovers, and manage your equipment and service calendar.
                            </p>
                        </div>

                        <Link
                            href="/provider/listings/new"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold self-start"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Create New Listing</span>
                        </Link>
                    </div>

                    {/* 1. Operational KPI Strip */}
                    <KpiMetricStrip
                        pendingRequestsCount={pendingRequests.length}
                        activeRentalsCount={activeAndUpcoming.length}
                        publishedListingsCount={dashboard?.listingCountsByStatus?.PUBLISHED ?? 4}
                        draftOrPausedCount={
                            (dashboard?.listingCountsByStatus?.DRAFT ?? 1) +
                            (dashboard?.listingCountsByStatus?.PAUSED_BY_PROVIDER ?? 0)
                        }
                    />

                    {/* 2. Escrow & Payout Wallet Summary */}
                    <EarningsWalletCard
                        pendingEscrowBalance={dashboard?.pendingEscrowBalance || 14800}
                        availableForPayout={dashboard?.availableForPayout || 32400}
                        totalEarnedThisMonth={dashboard?.totalEarnedThisMonth || 86500}
                    />

                    {/* 3. Incoming Approval Requests Queue */}
                    <section className="space-y-4">
                        <h2 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Incoming Booking Requests ({pendingRequests.length})
                        </h2>
                        <div className="space-y-4">
                            {pendingRequests.map((req) => (
                                <IncomingRequestActionCard
                                    key={req.id}
                                    booking={req}
                                    onDecisionSaved={() => refetch()}
                                />
                            ))}
                        </div>
                    </section>

                    {/* 4. Upcoming Handovers & Active Rentals */}
                    <UpcomingFulfillmentList bookings={activeAndUpcoming} />
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function ProviderOverviewPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderOverviewContent />
        </Suspense>
    );
}

