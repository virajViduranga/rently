"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, CheckCircle2, AlertTriangle } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useAuthStore } from "@/store/useAuthStore";
import { FULFILLMENT_METHODS, LISTING_TYPES, CANCELLATION_POLICIES } from "@/lib/constants";
import { InstantBookOrRequestForm } from "./InstantBookOrRequestForm";

export function PriceAndAvailabilityWidget({ listing, onOpenQuoteModal }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, setPendingBookingIntent } = useAuthStore();

    const isItem = listing.listingType === LISTING_TYPES.ITEM;

    // Default 24-hour window starting tomorrow at 08:00
    const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
    tomorrow.setMinutes(0, 0, 0);
    const dayAfter = new Date(tomorrow.getTime() + 24 * 3600 * 1000);

    const toLocalInputString = (d) => d.toISOString().slice(0, 16);

    const [formValues, setFormValues] = useState({
        startAtLocal: toLocalInputString(tomorrow),
        endAtLocal: toLocalInputString(dayAfter),
        quantity: 1,
        fulfillmentMethod: isItem
            ? FULFILLMENT_METHODS.SELF_PICKUP
            : FULFILLMENT_METHODS.ON_SITE_SERVICE,
        problemDescription: ""
    });

    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    const debouncedForm = useDebounce(formValues, 300);

    const startIso = new Date(debouncedForm.startAtLocal).toISOString();
    const endIso = new Date(debouncedForm.endAtLocal).toISOString();

    const calcPayload = {
        listingId: listing.id,
        startAt: startIso,
        endAt: endIso,
        quantity: debouncedForm.quantity,
        fulfillmentMethod: debouncedForm.fulfillmentMethod,
        deliveryDistanceKm: 5.0
    };

    // Query live backend price calculator (`POST /api/v1/bookings/calculate-price`)
    const { data: backendCalc, isFetching: calcLoading } = useQuery({
        queryKey: queryKeys.priceCalculation(calcPayload),
        queryFn: ({ signal }) => bookingsApi.calculatePrice(calcPayload, signal),
        enabled: Boolean(listing?.id && endIso > startIso)
    });

    // Fallback local calculation when backend is offline
    const hours = Math.max(
        1,
        Math.round((new Date(endIso) - new Date(startIso)) / (1000 * 3600))
    );
    const days = Math.max(1, Math.ceil(hours / 24));
    const unitRate = isItem
        ? listing.pricing?.dailyRate || 1800
        : listing.pricing?.baseServiceFee || 1500;
    const fallbackBase = (isItem ? days * unitRate : unitRate) * formValues.quantity;
    const fallbackDelivery =
        formValues.fulfillmentMethod === FULFILLMENT_METHODS.HOME_DELIVERY ? 650 : 0;
    const fallbackDeposit =
        (listing.pricing?.securityDepositAmount || 0) * formValues.quantity;
    const fallbackPlatformFee = Math.round(fallbackBase * 0.1);

    const calc = backendCalc || {
        currency: listing.pricing?.currency || "LKR",
        totalHours: hours,
        totalDays: days,
        baseAmount: fallbackBase,
        deliveryOrTravelFee: fallbackDelivery,
        platformFeeAmount: fallbackPlatformFee,
        securityDepositAmount: fallbackDeposit,
        totalPayableNow: fallbackBase + fallbackDelivery + fallbackDeposit,
        isAvailableForSelectedDates: true,
        unavailabilityReason: null
    };

    const handleUpdateForm = (partial) => {
        setSubmitError(null);
        setFormValues((prev) => ({ ...prev, ...partial }));
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setSubmitError(null);

        // If Guest, save booking intent in Zustand & redirect to /login
        if (!isAuthenticated()) {
            setPendingBookingIntent({
                listingId: listing.id,
                ...formValues
            });
            router.push(`/login?returnTo=${encodeURIComponent(pathname)}`);
            return;
        }

        try {
            setSubmitting(true);
            const created = await bookingsApi.createBooking({
                listingId: listing.id,
                quantity: formValues.quantity,
                requestedStartAt: new Date(formValues.startAtLocal).toISOString(),
                requestedEndAt: new Date(formValues.endAtLocal).toISOString(),
                fulfillmentMethod: formValues.fulfillmentMethod,
                problemDescription: formValues.problemDescription
            });
            router.push(`/bookings/${created.id}`);
        } catch (err) {
            setSubmitError(
                err?.message || "Could not create booking. Please check your selected dates."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const policyInfo =
        CANCELLATION_POLICIES[listing.cancellationPolicy] ||
        CANCELLATION_POLICIES.FLEXIBLE_2H;

    return (
        <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-5">
            {/* Top Rate Header */}
            <div className="flex items-baseline justify-between border-b border-[#DFD9CE] pb-4">
                <div>
                    <span className="text-2xl font-semibold text-[#1F2928]">
                        {formatCurrency(
                            isItem
                                ? listing.pricing?.dailyRate || listing.pricing?.hourlyRate
                                : listing.pricing?.baseServiceFee,
                            listing.pricing?.currency
                        )}
                    </span>
                    <span className="text-xs text-[#616E6C] ml-1.5">
                        {isItem ? "per day" : "base service fee"}
                    </span>
                </div>

                {isItem && listing.pricing?.hourlyRate && (
                    <span className="text-xs font-medium text-[#134E4A] bg-[#D5ECE9] px-2.5 py-1 rounded">
                        {formatCurrency(listing.pricing.hourlyRate, listing.pricing.currency)} / hour
                    </span>
                )}
            </div>

            {/* Availability Status Indicator */}
            {calc.isAvailableForSelectedDates ? (
                <div className="flex items-center gap-2 text-xs font-medium text-[#0F3D39] bg-[#D5ECE9] px-3 py-2 rounded">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                        Available for selected window ({calc.totalDays}{" "}
                        {calc.totalDays === 1 ? "day" : "days"})
                    </span>
                </div>
            ) : (
                <div className="flex items-start gap-2 text-xs font-medium text-[#A62B2B] bg-[#FADBD8] px-3 py-2 rounded">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{calc.unavailabilityReason}</span>
                </div>
            )}

            {/* Booking Input Form */}
            <InstantBookOrRequestForm
                listing={listing}
                formValues={formValues}
                onChange={handleUpdateForm}
                isAvailable={calc.isAvailableForSelectedDates}
                isSubmitting={submitting}
                onSubmitBooking={handleBookingSubmit}
                onOpenQuoteModal={onOpenQuoteModal}
            />

            {submitError && (
                <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/60 p-2.5 rounded">
                    {submitError}
                </p>
            )}

            {/* Live Itemized Price & Escrow Deposit Breakdown (`FR-BKG-05`) */}
            <div
                className={`pt-4 border-t border-[#DFD9CE] space-y-2 text-xs ${calcLoading ? "opacity-60" : "opacity-100"
                    }`}
            >
                <div className="flex justify-between text-[#616E6C]">
                    <span>
                        {isItem
                            ? `Base rental (${calc.totalDays}d × ${formValues.quantity})`
                            : "Base service estimate"}
                    </span>
                    <span className="font-medium text-[#1F2928]">
                        {formatCurrency(calc.baseAmount, calc.currency)}
                    </span>
                </div>

                {calc.deliveryOrTravelFee > 0 && (
                    <div className="flex justify-between text-[#616E6C]">
                        <span>Delivery / travel fee</span>
                        <span className="font-medium text-[#1F2928]">
                            {formatCurrency(calc.deliveryOrTravelFee, calc.currency)}
                        </span>
                    </div>
                )}

                {calc.securityDepositAmount > 0 && (
                    <div className="flex justify-between text-[#134E4A]">
                        <span>Refundable Escrow Deposit</span>
                        <span className="font-semibold">
                            {formatCurrency(calc.securityDepositAmount, calc.currency)}
                        </span>
                    </div>
                )}

                <div className="pt-2.5 border-t border-[#DFD9CE] flex justify-between text-sm font-semibold text-[#1F2928]">
                    <span>Total Held in Escrow</span>
                    <span>{formatCurrency(calc.totalPayableNow, calc.currency)}</span>
                </div>
            </div>

            {/* Cancellation Policy & Escrow Footer */}
            <div className="pt-2 space-y-1.5 text-[11px] text-[#616E6C]">
                <div className="flex items-center gap-1.5 text-[#1F2928] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#134E4A]" />
                    <span>{policyInfo.label}</span>
                </div>
                <p>
                    Exact street address and 4-digit handover PIN unlock immediately after Escrow authorization.
                </p>
            </div>
        </div>
    );
}