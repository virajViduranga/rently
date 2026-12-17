"use client";

import React, { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { History, Camera } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BookingStateStepper } from "@/components/bookings/BookingStateStepper";
import { SnapshotPriceReceipt } from "@/components/bookings/SnapshotPriceReceipt";
import { QrAndPinDisplayCard } from "@/components/bookings/QrAndPinDisplayCard";
import { EscrowCheckoutModal } from "@/components/bookings/EscrowCheckoutModal";
import { HandoverInspectionModal } from "@/components/bookings/HandoverInspectionModal";
import { RejectAtHandoverModal } from "@/components/bookings/RejectAtHandoverModal";
import { BreakdownReportModal } from "@/components/bookings/BreakdownReportModal";
import { ExtensionRequestModal } from "@/components/bookings/ExtensionRequestModal";
import { ReturnCompletionModal } from "@/components/bookings/ReturnCompletionModal";
import { BlindReviewModal } from "@/components/bookings/BlindReviewModal";
import { BookingTimelineDrawer } from "@/components/bookings/BookingTimelineDrawer";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";
import { bookingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTimeSL } from "@/lib/utils";
import { FALLBACK_CUSTOMER_BOOKINGS } from "@/app/dashboard/customer/page";

function BookingControlCenterContent() {
    const params = useParams();
    const bookingId = params?.id || "bk-seed-101";

    const { data: detailData } = useQuery({
        queryKey: queryKeys.bookingDetail(bookingId),
        queryFn: () => bookingsApi.getBookingDetail(bookingId)
    });

    const [localBooking, setLocalBooking] = useState(null);
    const [unlockedPins, setUnlockedPins] = useState({
        handoverStartPin: "4821",
        returnPin: "9315"
    });

    // Modals state
    const [escrowModalOpen, setEscrowModalOpen] = useState(false);
    const [handoverModalOpen, setHandoverModalOpen] = useState(false);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [breakdownModalOpen, setBreakdownModalOpen] = useState(false);
    const [extendModalOpen, setExtendModalOpen] = useState(false);
    const [returnModalOpen, setReturnModalOpen] = useState(false);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [timelineOpen, setTimelineOpen] = useState(false);

    const booking =
        localBooking ||
        detailData?.booking ||
        FALLBACK_CUSTOMER_BOOKINGS.find((b) => b.id === bookingId) ||
        FALLBACK_CUSTOMER_BOOKINGS[0];

    const deposit = detailData?.deposit || {
        status: booking?.status === "COMPLETED" ? "RELEASED_TO_CUSTOMER" : "ACTIVE_IN_ESCROW",
        heldAmount: booking?.pricingSnapshot?.securityDepositAmount || 8000,
        refundedToCustomerAmount:
            booking?.status === "COMPLETED"
                ? booking?.pricingSnapshot?.securityDepositAmount || 8000
                : 0
    };

    const inspections = detailData?.inspections || [
        {
            id: "insp-1",
            stage: "PRE_HANDOVER_ITEM_CHECK",
            submittedByRole: "CUSTOMER",
            workingTestPassed: true,
            preExistingDamageNotes:
                "Minor scuff on left handle logged at pickup; chuck and batteries tested OK.",
            createdAt: "2026-11-18T08:02:00Z",
            mediaProof: [
                {
                    url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
                }
            ]
        }
    ];

    const timelineEvents = detailData?.timelineEvents || [
        {
            id: "ev-1",
            fromStatus: "NONE",
            toStatus: "AWAITING_PAYMENT",
            actorType: "CUSTOMER",
            reason: "Instant booking created",
            createdAt: "2026-11-18T07:30:00Z"
        },
        {
            id: "ev-2",
            fromStatus: "AWAITING_PAYMENT",
            toStatus: booking?.status,
            actorType: "CUSTOMER",
            reason: "Escrow and security deposit authorized",
            createdAt: "2026-11-18T07:35:00Z"
        }
    ];

    const handleCancelBooking = async () => {
        try {
            const cancelled = await bookingsApi.cancelBooking(booking.id, {
                reasonCode: "CUSTOMER_CHANGED_MIND",
                notes: "Cancelled from Booking Control Center"
            });
            setLocalBooking(cancelled);
        } catch {
            setLocalBooking({ ...booking, status: "CANCELLED" });
        }
    };

    const handleConfirmServiceComplete = async () => {
        try {
            const done = await bookingsApi.confirmCompletionOrClaimDamage(booking.id, {
                allGoodReleaseDeposit: true
            });
            setLocalBooking(done);
        } catch {
            setLocalBooking({ ...booking, status: "COMPLETED" });
        }
    };

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    {/* Top Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <span className="text-xs font-medium text-[#616E6C]">
                                Booking Reference: {booking?.bookingNumber}
                            </span>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928] mt-0.5">
                                {booking?.listingSnapshot?.title}
                            </h1>
                        </div>

                        <button
                            type="button"
                            onClick={() => setTimelineOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FAF8F5] border border-[#DFD9CE] hover:bg-[#EDE8DF] text-xs font-semibold text-[#1F2928] self-start"
                        >
                            <History className="w-3.5 h-3.5 text-[#134E4A]" />
                            <span>View Audit Timeline</span>
                        </button>
                    </div>

                    {/* 1. Live Lifecycle Stepper */}
                    <BookingStateStepper status={booking?.status} />

                    {/* 2-Hour Return Inspection Auto-Release Countdown Banner */}
                    {booking?.status === "RETURN_PENDING" &&
                        booking?.schedule?.inspectionWindowExpiresAt && (
                            <div className="bg-[#D5ECE9] border border-[#DFD9CE] p-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="text-xs text-[#0F3D39] space-y-0.5">
                                    <p className="font-semibold font-title capitalize">
                                        2-Hour Automated Deposit Protection Active
                                    </p>
                                    <p>
                                        If the provider does not report a damage claim before the timer expires, Rently automatically releases 100% of your deposit.
                                    </p>
                                </div>
                                <CountdownTimerBadge
                                    expiresAtIso={booking.schedule.inspectionWindowExpiresAt}
                                    label="Auto-release in"
                                />
                            </div>
                        )}

                    {/* Main 2-Column Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left 7 Cols: Action Center, Unlocked PINs, and Condition Evidence */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Contextual Action Card */}
                            <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                                <h2 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                                    Available Booking Actions
                                </h2>

                                <div className="flex flex-wrap gap-2.5">
                                    {(booking?.status === "AWAITING_PAYMENT" ||
                                        booking?.status === "ACCEPTED") && (
                                        <button
                                            type="button"
                                            onClick={() => setEscrowModalOpen(true)}
                                            className="px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                                        >
                                            Pay & Lock Escrow Now
                                        </button>
                                    )}

                                    {(booking?.status === "CONFIRMED" ||
                                        booking?.status === "READY_FOR_PICKUP") && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setHandoverModalOpen(true)}
                                                className="px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                                            >
                                                Inspect Condition & Enter Handover PIN
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRejectModalOpen(true)}
                                                className="px-4 py-2.5 bg-[#A62B2B] text-[#FAF8F5] text-xs font-semibold"
                                            >
                                                Reject Faulty Item (100% Refund)
                                            </button>
                                        </>
                                    )}

                                    {(booking?.status === "IN_PROGRESS" ||
                                        booking?.status === "OVERDUE") && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setReturnModalOpen(true)}
                                                className="px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                                            >
                                                Mark Item Returned / Job Complete
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setExtendModalOpen(true)}
                                                className="px-4 py-2.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#1F2928] text-xs font-semibold"
                                            >
                                                Extend Rental Time
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setBreakdownModalOpen(true)}
                                                className="px-4 py-2.5 bg-[#D97724] text-[#FAF8F5] text-xs font-semibold"
                                            >
                                                Report Breakdown (Pause Timer)
                                            </button>
                                        </>
                                    )}

                                    {booking?.status === "RETURN_PENDING" && (
                                        <button
                                            type="button"
                                            onClick={handleConfirmServiceComplete}
                                            className="px-4 py-2.5 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                                        >
                                            Confirm Final Completion & Release Escrow
                                        </button>
                                    )}

                                    {booking?.status === "COMPLETED" && (
                                        <button
                                            type="button"
                                            onClick={() => setReviewModalOpen(true)}
                                            className="px-4 py-2.5 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold"
                                        >
                                            Leave Blind Mutual Review
                                        </button>
                                    )}

                                    {["PENDING", "AWAITING_PAYMENT", "CONFIRMED"].includes(
                                        booking?.status
                                    ) && (
                                        <button
                                            type="button"
                                            onClick={handleCancelBooking}
                                            className="px-4 py-2.5 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#EDE8DF] text-xs font-medium text-[#A62B2B]"
                                        >
                                            Cancel Booking
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Unlocked Address & PINs */}
                            <QrAndPinDisplayCard
                                booking={booking}
                                unlockedPins={unlockedPins}
                            />

                            {/* Pre & Post Handover Condition Evidence Viewer */}
                            <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                                <div className="flex items-center gap-2">
                                    <Camera className="w-4 h-4 text-[#134E4A]" />
                                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                                        Timestamped Condition Evidence Log
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {inspections.map((insp) => (
                                        <div
                                            key={insp.id}
                                            className="bg-[#F7F4EF] border border-[#DFD9CE] p-3 space-y-2 text-xs"
                                        >
                                            <span className="inline-block px-2 py-0.5 bg-[#EDE8DF] font-semibold text-[#1F2928]">
                                                {insp.stage}
                                            </span>
                                            {insp.mediaProof?.[0]?.url && (
                                                <div className="aspect-[16/10] bg-[#EDE8DF] overflow-hidden">
                                                    <img
                                                        src={insp.mediaProof[0].url}
                                                        alt={insp.stage}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}
                                            <p className="text-[#1F2928]">
                                                {insp.preExistingDamageNotes}
                                            </p>
                                            <p className="text-[11px] text-[#616E6C]">
                                                Logged: {formatDateTimeSL(insp.createdAt)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right 5 Cols: Immutable Snapshot Price Receipt */}
                        <div className="lg:col-span-5">
                            <SnapshotPriceReceipt booking={booking} deposit={deposit} />
                        </div>
                    </div>
                </div>

                {/* All Lifecycle Modals & Drawers */}
                <EscrowCheckoutModal
                    booking={booking}
                    isOpen={escrowModalOpen}
                    onClose={() => setEscrowModalOpen(false)}
                    onPaymentSuccess={(res) => {
                        setUnlockedPins({
                            handoverStartPin: res.handoverStartPin || "4821",
                            returnPin: res.returnPin || "9315"
                        });
                        setLocalBooking({ ...booking, status: "CONFIRMED" });
                    }}
                />

                <HandoverInspectionModal
                    booking={booking}
                    defaultPin={unlockedPins.handoverStartPin}
                    isOpen={handoverModalOpen}
                    onClose={() => setHandoverModalOpen(false)}
                    onStarted={(updated) => setLocalBooking(updated)}
                />

                <RejectAtHandoverModal
                    booking={booking}
                    isOpen={rejectModalOpen}
                    onClose={() => setRejectModalOpen(false)}
                    onRejected={(updated) => setLocalBooking(updated)}
                />

                <BreakdownReportModal
                    booking={booking}
                    isOpen={breakdownModalOpen}
                    onClose={() => setBreakdownModalOpen(false)}
                    onPaused={(updated) => setLocalBooking(updated)}
                />

                <ExtensionRequestModal
                    booking={booking}
                    isOpen={extendModalOpen}
                    onClose={() => setExtendModalOpen(false)}
                    onExtended={(updated) => setLocalBooking(updated)}
                />

                <ReturnCompletionModal
                    booking={booking}
                    defaultReturnPin={unlockedPins.returnPin}
                    isOpen={returnModalOpen}
                    onClose={() => setReturnModalOpen(false)}
                    onReturned={(updated) => setLocalBooking(updated)}
                />

                <BlindReviewModal
                    booking={booking}
                    isOpen={reviewModalOpen}
                    onClose={() => setReviewModalOpen(false)}
                />

                <BookingTimelineDrawer
                    events={timelineEvents}
                    isOpen={timelineOpen}
                    onClose={() => setTimelineOpen(false)}
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function BookingControlCenterPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <BookingControlCenterContent />
        </Suspense>
    );
}

