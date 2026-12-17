"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ActionAlertStrip } from "@/components/customer/ActionAlertStrip";
import { BookingSummaryCard } from "@/components/customer/BookingSummaryCard";
import { QuoteOfferCard } from "@/components/customer/QuoteOfferCard";
import { SupportTicketMiniList } from "@/components/customer/SupportTicketMiniList";
import { ListingCard } from "@/components/common/ListingCard";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { SEARCH_FALLBACK_LISTINGS } from "@/app/search/page";

export const FALLBACK_CUSTOMER_BOOKINGS = [
    {
        id: "bk-seed-101",
        bookingNumber: "BK-20261118-1001",
        bookingType: "ITEM",
        status: "CONFIRMED",
        quantity: 1,
        listingId: "seed-item-1",
        listingSnapshot: {
            title: "Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)",
            listingType: "ITEM",
            primaryImageUrl:
                "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
            baselinePhotosAtBooking: [
                "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80"
            ],
            includedAccessoriesAtBooking: [
                "2x 18V 2.0Ah Batteries",
                "GAL 18V-20 Charger",
                "Carrying Case",
                "25x Drill Bits"
            ],
            replacementValueAtBooking: 48000,
            cancellationPolicyAtBooking: "FLEXIBLE_2H",
            pricingAtBooking: {
                currency: "LKR",
                hourlyRate: 400,
                dailyRate: 1800,
                securityDepositAmount: 8000,
                lateFeePerHour: 250
            }
        },
        pricingSnapshot: {
            currency: "LKR",
            subtotalAmount: 1800,
            deliveryOrTravelFee: 0,
            securityDepositAmount: 8000,
            platformFeeAmount: 180,
            totalChargeAmount: 9800,
            netProviderPayoutEstimate: 1620
        },
        schedule: {
            requestedStartAt: "2026-11-19T08:00:00Z",
            requestedEndAt: "2026-11-20T08:00:00Z"
        },
        fulfillment: {
            method: "SELF_PICKUP",
            handoverAddress: "No 42, Kandy Road, Mirigama"
        }
    },
    {
        id: "bk-seed-102",
        bookingNumber: "BK-20261118-1002",
        bookingType: "SERVICE",
        status: "IN_PROGRESS",
        quantity: 1,
        listingId: "seed-svc-1",
        listingSnapshot: {
            title: "NVQ Certified Electrician — Distribution Board & Fault Repair",
            listingType: "SERVICE",
            primaryImageUrl:
                "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
            cancellationPolicyAtBooking: "FLEXIBLE_2H",
            pricingAtBooking: {
                currency: "LKR",
                baseServiceFee: 1500,
                securityDepositAmount: 0,
                lateFeePerHour: 0
            }
        },
        pricingSnapshot: {
            currency: "LKR",
            subtotalAmount: 3500,
            deliveryOrTravelFee: 0,
            securityDepositAmount: 0,
            platformFeeAmount: 350,
            totalChargeAmount: 3500,
            netProviderPayoutEstimate: 3150
        },
        schedule: {
            requestedStartAt: "2026-11-18T09:00:00Z",
            requestedEndAt: "2026-11-18T12:00:00Z",
            actualHandoverStartedAt: "2026-11-18T09:05:00Z"
        },
        fulfillment: {
            method: "ON_SITE_SERVICE",
            handoverAddress: "No 18, Giriulla Road, Mirigama"
        }
    }
];

export const FALLBACK_CUSTOMER_QUOTES = [
    {
        id: "qt-seed-1",
        listingId: "seed-svc-2",
        scopeSummary:
            "Rope-secured trimming of 2 overhanging mango branches above roof tiles and cutting into logs.",
        currency: "LKR",
        totalAmount: 5500,
        estimatedDurationMinutes: 120,
        proposedStartAt: "2026-11-22T09:00:00Z",
        expiresAt: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
        status: "SENT",
        lineItems: [
            {
                label: "Climber & Stihl chainsaw rigging labor",
                category: "LABOR",
                quantity: 1,
                unitPrice: 4500,
                total: 4500
            },
            {
                label: "Branch clearing & log stacking",
                category: "EQUIPMENT_RENTAL",
                quantity: 1,
                unitPrice: 1000,
                total: 1000
            }
        ]
    }
];

function CustomerDashboardContent() {
    const { data: dashboard } = useQuery({
        queryKey: queryKeys.customerDashboard,
        queryFn: () => engagementAndAdminApi.getCustomerDashboard()
    });

    const upcomingBookings =
        dashboard?.upcomingBookings?.length > 0
            ? dashboard.upcomingBookings
            : [FALLBACK_CUSTOMER_BOOKINGS[0]];

    const activeBookings =
        dashboard?.activeBookings?.length > 0
            ? dashboard.activeBookings
            : [FALLBACK_CUSTOMER_BOOKINGS[1]];

    const pendingQuotes =
        dashboard?.pendingQuotes?.length > 0
            ? dashboard.pendingQuotes
            : FALLBACK_CUSTOMER_QUOTES;

    const actionItems =
        dashboard?.actionItems?.length > 0
            ? dashboard.actionItems
            : [
                "Handover ready for BK-20261118-1001: Present your 4-digit PIN only after verifying the Bosch drill in person.",
                "Service quote received for Tree Cutting (LKR 5,500): Review and accept before expiry."
            ];

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-8">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                Customer Overview
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Track your active tool rentals, escrow deposits, and incoming service quotes.
                            </p>
                        </div>

                        <Link
                            href="/search"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors self-start"
                        >
                            <span>Browse Items & Services</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    {/* 1. Urgent Action Alert Strip */}
                    <ActionAlertStrip actionItems={actionItems} />

                    {/* 2. Active & Upcoming Bookings */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                                Active & Upcoming Bookings
                            </h2>
                            <Link
                                href="/bookings"
                                className="text-xs font-semibold text-[#134E4A] hover:underline"
                            >
                                View All Bookings
                            </Link>
                        </div>

                        <div className="space-y-4">
                            {[...activeBookings, ...upcomingBookings].map((bk) => (
                                <BookingSummaryCard key={bk.id} booking={bk} />
                            ))}
                        </div>
                    </section>

                    {/* 3. Pending Service Quotes */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                                Pending Service Quotes
                            </h2>
                            <Link
                                href="/quotes"
                                className="text-xs font-semibold text-[#134E4A] hover:underline"
                            >
                                Manage Quotes & Broadcasts
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pendingQuotes.map((q) => (
                                <QuoteOfferCard key={q.id} quote={q} />
                            ))}
                        </div>
                    </section>

                    {/* 4. Saved Favorites Preview */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                                Saved Listings
                            </h2>
                            <Link
                                href="/favorites"
                                className="text-xs font-semibold text-[#134E4A] hover:underline"
                            >
                                View All Saved
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {SEARCH_FALLBACK_LISTINGS.slice(0, 3).map((item) => (
                                <ListingCard key={item.id} listing={item} isFavorited />
                            ))}
                        </div>
                    </section>

                    {/* 5. Support & Dispute Tickets */}
                    <SupportTicketMiniList tickets={dashboard?.openSupportTickets || []} />
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function CustomerDashboardPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <CustomerDashboardContent />
        </Suspense>
    );
}

