"use client";

import React, { useState, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { StatusFilterTabs } from "@/components/bookings/StatusFilterTabs";
import { BookingRowCard } from "@/components/bookings/BookingRowCard";
import { PaginationControls } from "@/components/search/PaginationControls";
import { bookingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { FALLBACK_CUSTOMER_BOOKINGS } from "@/app/dashboard/customer/page";

const TAB_TO_STATUS_LIST = {
    ALL: null,
    UPCOMING: ["PENDING", "ACCEPTED", "AWAITING_PAYMENT", "CONFIRMED", "READY_FOR_PICKUP"],
    ACTIVE: ["IN_PROGRESS", "PAUSED_BREAKDOWN", "OVERDUE", "RETURN_PENDING"],
    COMPLETED: ["COMPLETED"],
    CANCELLED: ["CANCELLED", "DECLINED", "EXPIRED", "REJECTED_AT_HANDOVER"],
    DISPUTED: ["DISPUTED"]
};

function CustomerBookingHistoryContent() {
    const [activeTab, setActiveTab] = useState("ALL");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(12);

    const { data: fetchedBookings } = useQuery({
        queryKey: queryKeys.myBookings("CUSTOMER", activeTab, page),
        queryFn: () =>
            bookingsApi.getMyBookings({
                roleView: "CUSTOMER",
                page,
                size: pageSize
            })
    });

    const rawList =
        fetchedBookings && fetchedBookings.length > 0
            ? fetchedBookings
            : FALLBACK_CUSTOMER_BOOKINGS;

    const allowedStatuses = TAB_TO_STATUS_LIST[activeTab];
    const filteredBookings = allowedStatuses
        ? rawList.filter((b) => allowedStatuses.includes(b.status))
        : rawList;

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            My Bookings & Rentals
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            View upcoming pickups, active timers, completed returns, and escrow receipts.
                        </p>
                    </div>

                    <StatusFilterTabs
                        activeTab={activeTab}
                        onChange={(tab) => {
                            setActiveTab(tab);
                            setPage(0);
                        }}
                    />

                    {filteredBookings.length === 0 ? (
                        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 text-center space-y-2">
                            <p className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                                No Bookings In This Status Tab
                            </p>
                            <p className="text-xs text-[#616E6C]">
                                Switch tabs above or browse available items and services.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredBookings.map((booking) => (
                                <BookingRowCard key={booking.id} booking={booking} />
                            ))}
                        </div>
                    )}

                    <PaginationControls
                        currentPage={page}
                        pageSize={pageSize}
                        currentItemCount={filteredBookings.length}
                        onPageChange={setPage}
                        onPageSizeChange={(s) => {
                            setPageSize(s);
                            setPage(0);
                        }}
                    />
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function CustomerBookingHistoryPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <CustomerBookingHistoryContent />
        </Suspense>
    );
}

