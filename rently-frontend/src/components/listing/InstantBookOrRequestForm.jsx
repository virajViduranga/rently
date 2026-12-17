"use client";

import React from "react";
import { Calendar, Truck } from "lucide-react";
import { FULFILLMENT_METHODS, LISTING_TYPES } from "@/lib/constants";

export function InstantBookOrRequestForm({
    listing,
    formValues,
    onChange,
    isAvailable = true,
    isSubmitting = false,
    onSubmitBooking,
    onOpenQuoteModal
}) {
    const isItem = listing.listingType === LISTING_TYPES.ITEM;
    const maxStock = listing.itemDetails?.availableStockQuantity || 1;
    const requiresCustomQuote =
        listing.pricing?.pricingModel === "CUSTOM_QUOTE_REQUIRED";

    return (
        <form onSubmit={onSubmitBooking} className="space-y-3.5">
            {/* Start & End Date/Time Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        {isItem ? "Pickup Date & Time" : "Preferred Service Start"}
                    </label>
                    <div className="relative">
                        <input
                            type="datetime-local"
                            required
                            value={formValues.startAtLocal}
                            onChange={(e) => onChange({ startAtLocal: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        {isItem ? "Return Date & Time" : "Estimated Completion"}
                    </label>
                    <div className="relative">
                        <input
                            type="datetime-local"
                            required
                            value={formValues.endAtLocal}
                            onChange={(e) => onChange({ endAtLocal: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                        />
                    </div>
                </div>
            </div>

            {/* Quantity & Fulfillment Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {isItem && (
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Quantity (Max {maxStock})
                        </label>
                        <input
                            type="number"
                            min={1}
                            max={maxStock}
                            value={formValues.quantity}
                            onChange={(e) =>
                                onChange({
                                    quantity: Math.max(1, Math.min(maxStock, Number(e.target.value)))
                                })
                            }
                            className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                        />
                    </div>
                )}

                <div className={isItem ? "space-y-1" : "sm:col-span-2 space-y-1"}>
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Fulfillment Method
                    </label>
                    <select
                        value={formValues.fulfillmentMethod}
                        onChange={(e) => onChange({ fulfillmentMethod: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-medium rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
                    >
                        {isItem ? (
                            <>
                                <option value={FULFILLMENT_METHODS.SELF_PICKUP}>
                                    Self-Pickup in {listing.city}
                                </option>
                                {listing.itemDetails?.fulfillmentOptions?.homeDeliveryAvailable && (
                                    <option value={FULFILLMENT_METHODS.HOME_DELIVERY}>
                                        Provider Home Delivery
                                    </option>
                                )}
                            </>
                        ) : (
                            <>
                                <option value={FULFILLMENT_METHODS.ON_SITE_SERVICE}>
                                    On-Site at My Address
                                </option>
                                <option value={FULFILLMENT_METHODS.IN_SHOP_SERVICE}>
                                    At Provider Workshop
                                </option>
                            </>
                        )}
                    </select>
                </div>
            </div>

            {/* Optional Service Task Description */}
            {!isItem && (
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Brief Task Description
                    </label>
                    <textarea
                        rows={2}
                        value={formValues.problemDescription || ""}
                        onChange={(e) => onChange({ problemDescription: e.target.value })}
                        placeholder="Describe the repair, wall area, or tree branches to cut..."
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                    />
                </div>
            )}

            {/* Primary Action Buttons */}
            <div className="pt-2 space-y-2">
                {!requiresCustomQuote && (
                    <button
                        type="submit"
                        disabled={!isAvailable || isSubmitting}
                        className={`w-full py-2.5 px-4 rounded-md text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 ${isItem
                                ? "bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C]"
                                : "bg-[#D97724] text-[#FAF8F5] hover:bg-[#C0651B]"
                            }`}
                    >
                        {isSubmitting
                            ? "Processing..."
                            : listing.instantBookingEnabled
                                ? "Instant Book & Lock Escrow"
                                : "Request Booking Approval"}
                    </button>
                )}

                {!isItem && (
                    <button
                        type="button"
                        onClick={onOpenQuoteModal}
                        className="w-full py-2.5 px-4 rounded-md text-xs font-semibold bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#1F2928] transition-colors"
                    >
                        Upload Task Photos for Custom Locked Quote
                    </button>
                )}
            </div>
        </form>
    );
}
