"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";

export function SnapshotPriceReceipt({ booking, deposit }) {
    const snap = booking?.listingSnapshot || {};
    const price = booking?.pricingSnapshot || {};
    const currency = price.currency || "LKR";

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="border-b border-[#DFD9CE] pb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#616E6C] block font-title capitalize">
                    Immutable Booking Snapshot
                </span>
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928] mt-0.5">
                    Locked Price & Escrow Ledger
                </h3>
                {snap.capturedAt && (
                    <p className="text-[11px] text-[#616E6C] mt-0.5">
                        Rates locked on {formatDateTimeSL(snap.capturedAt)}
                    </p>
                )}
            </div>

            <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#616E6C]">
                    <span>Base Rental / Service Amount</span>
                    <span className="font-medium text-[#1F2928]">
                        {formatCurrency(price.subtotalAmount, currency)}
                    </span>
                </div>

                {price.deliveryOrTravelFee > 0 && (
                    <div className="flex justify-between text-[#616E6C]">
                        <span>Delivery / Travel Fee</span>
                        <span className="font-medium text-[#1F2928]">
                            {formatCurrency(price.deliveryOrTravelFee, currency)}
                        </span>
                    </div>
                )}

                {price.extensionFeeTotal > 0 && (
                    <div className="flex justify-between text-[#616E6C]">
                        <span>Approved Extension Charges</span>
                        <span className="font-medium text-[#1F2928]">
                            {formatCurrency(price.extensionFeeTotal, currency)}
                        </span>
                    </div>
                )}

                {price.latePenaltyTotal > 0 && (
                    <div className="flex justify-between text-[#A62B2B]">
                        <span>Overdue Late Return Penalty</span>
                        <span className="font-semibold">
                            {formatCurrency(price.latePenaltyTotal, currency)}
                        </span>
                    </div>
                )}

                {price.securityDepositAmount > 0 && (
                    <div className="flex justify-between text-[#134E4A]">
                        <span>Refundable Security Deposit</span>
                        <span className="font-semibold">
                            {formatCurrency(price.securityDepositAmount, currency)}
                        </span>
                    </div>
                )}

                <div className="pt-3 border-t border-[#DFD9CE] flex justify-between text-sm font-semibold font-title capitalize text-[#1F2928]">
                    <span>Total Escrow Locked</span>
                    <span>{formatCurrency(price.totalChargeAmount, currency)}</span>
                </div>
            </div>

            {deposit && (
                <div className="p-3 bg-[#D5ECE9] text-[#0F3D39] text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold font-title capitalize">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>Deposit State: {deposit.status}</span>
                    </div>
                    <p>
                        Held: {formatCurrency(deposit.heldAmount, currency)}
                        {deposit.refundedToCustomerAmount > 0 &&
                            ` — Refunded: ${formatCurrency(deposit.refundedToCustomerAmount, currency)}`}
                    </p>
                </div>
            )}
        </div>
    );
}

export default SnapshotPriceReceipt;

