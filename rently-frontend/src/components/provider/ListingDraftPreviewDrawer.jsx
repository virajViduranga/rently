"use client";

import React from "react";
import { X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export function ListingDraftPreviewDrawer({ formState, isOpen, onClose }) {
    if (!isOpen || !formState) return null;

    const isItem = formState.listingType === "ITEM";

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex justify-end">
            <div className="w-full max-w-lg bg-[#FAF8F5] border-l border-[#DFD9CE] h-full p-6 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                        <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                            Listing Preview (Public View)
                        </h3>
                        <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {formState.images?.[0]?.url && (
                        <div className="aspect-[16/10] bg-[#EDE8DF] border border-[#DFD9CE] overflow-hidden">
                            <img
                                src={formState.images[0].url}
                                alt={formState.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <span className="inline-block px-2.5 py-0.5 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold font-title capitalize">
                            {isItem ? "ITEM RENTAL" : "SERVICE"}
                        </span>
                        <h4 className="text-lg font-semibold font-title capitalize text-[#1F2928]">
                            {formState.title || "Untitled Listing"}
                        </h4>
                        <p className="text-xs text-[#616E6C]">
                            Public Location: {formState.publicAreaLabel}, {formState.city} (Street address masked)
                        </p>
                        <p className="text-xs text-[#1F2928] leading-relaxed pt-2">
                            {formState.description}
                        </p>
                    </div>

                    <div className="p-4 bg-[#EDE8DF] space-y-1 text-xs">
                        <p className="font-semibold text-[#1F2928]">
                            Primary Rate:{" "}
                            {formatCurrency(
                                isItem
                                    ? formState.pricing?.dailyRate
                                    : formState.pricing?.baseServiceFee,
                                "LKR"
                            )}
                        </p>
                        {isItem && (
                            <p className="text-[#616E6C]">
                                Security Deposit:{" "}
                                {formatCurrency(formState.pricing?.securityDepositAmount, "LKR")}
                            </p>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold mt-6"
                >
                    Close Preview
                </button>
            </div>
        </div>
    );
}

export default ListingDraftPreviewDrawer;

