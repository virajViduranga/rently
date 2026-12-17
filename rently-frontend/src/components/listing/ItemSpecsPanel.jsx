"use client";

import React from "react";
import { Check, Truck, Package, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { BaselineConditionBadge } from "./BaselineConditionBadge";

export function ItemSpecsPanel({ listing }) {
    const item = listing.itemDetails || {};
    const pricing = listing.pricing || {};
    const fulfillment = item.fulfillmentOptions || {};
    const baselineCount = (listing.images || []).filter(
        (i) => i.isBaselineConditionPhoto
    ).length;

    return (
        <div className="space-y-6">
            <BaselineConditionBadge
                itemCondition={item.itemCondition}
                baselineConditionNotes={item.baselineConditionNotes}
                baselinePhotoCount={baselineCount}
            />

            {/* Technical Specifications Grid */}
            <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1F2928]">
                    Equipment Specifications & Stock
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                        <span className="block text-[#616E6C]">Brand</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {item.brand || "Standard"}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Model</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {item.modelNumber || "Verified Unit"}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Available Stock</span>
                        <span className="font-semibold text-[#134E4A] mt-0.5 block">
                            {item.availableStockQuantity ?? 1} of {item.totalStockQuantity ?? 1} units available
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Replacement Value</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {formatCurrency(item.replacementValue || 0, pricing.currency)}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Preparation Buffer</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {item.turnaroundBufferMinutes || 60} mins between rentals
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Late Return Rate</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {formatCurrency(pricing.lateFeePerHour || 0, pricing.currency)} per hour
                        </span>
                    </div>
                </div>
            </div>

            {/* Included Accessories Checklist (Checked at QR Handover) */}
            {Array.isArray(item.includedAccessories) &&
                item.includedAccessories.length > 0 && (
                    <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-3">
                        <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-[#134E4A]" />
                            <h3 className="text-sm font-semibold text-[#1F2928]">
                                Included Accessories (Verified at Handover)
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {item.includedAccessories.map((acc) => (
                                <div
                                    key={acc}
                                    className="flex items-center gap-2 text-xs text-[#1F2928] bg-[#F7F4EF] px-3 py-2 rounded border border-[#DFD9CE]"
                                >
                                    <Check className="w-3.5 h-3.5 text-[#134E4A] shrink-0" />
                                    <span>{acc}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            {/* Fulfillment & Delivery Options */}
            <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-3">
                <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#134E4A]" />
                    <h3 className="text-sm font-semibold text-[#1F2928]">
                        Pickup & Delivery Options
                    </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded bg-[#F7F4EF] border border-[#DFD9CE] space-y-1">
                        <p className="font-semibold text-[#1F2928]">Self-Pickup</p>
                        <p className="text-[#616E6C]">
                            {fulfillment.selfPickupAllowed !== false
                                ? `Free pickup in ${listing.publicAreaLabel || listing.city}. Exact street address revealed after Escrow lock.`
                                : "Not available for self-pickup"}
                        </p>
                    </div>
                    <div className="p-3 rounded bg-[#F7F4EF] border border-[#DFD9CE] space-y-1">
                        <p className="font-semibold text-[#1F2928]">Provider Home Delivery</p>
                        <p className="text-[#616E6C]">
                            {fulfillment.homeDeliveryAvailable
                                ? `Up to ${fulfillment.maxDeliveryRadiusKm || 15} km (${formatCurrency(
                                    fulfillment.deliveryFeeBase || 0,
                                    pricing.currency
                                )} base + ${formatCurrency(
                                    fulfillment.deliveryFeePerKm || 0,
                                    pricing.currency
                                )}/km)`
                                : "Self-pickup or customer-arranged courier only"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Safety & Deposit Claim Conditions */}
            {(item.usageSafetyInstructions || pricing.depositClaimConditions) && (
                <div className="rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] p-4 space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#1F2928]">
                        <AlertCircle className="w-4 h-4 text-[#D97724]" />
                        <span>Usage Guidelines & Deposit Release Terms</span>
                    </div>
                    {item.usageSafetyInstructions && (
                        <p className="text-[#1F2928]">{item.usageSafetyInstructions}</p>
                    )}
                    {pricing.depositClaimConditions && (
                        <p className="text-[#616E6C]">{pricing.depositClaimConditions}</p>
                    )}
                </div>
            )}
        </div>
    );
}

