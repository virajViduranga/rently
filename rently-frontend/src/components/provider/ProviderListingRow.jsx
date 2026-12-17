"use client";

import React from "react";
import Link from "next/link";
import { Edit3, Eye, PauseCircle, UploadCloud } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { PublicationStatusBadge } from "./PublicationStatusBadge";

export function ProviderListingRow({
    listing,
    onPublishDraft,
    onRequestDeleteOrPause
}) {
    const isItem = listing.listingType === "ITEM";
    const primaryRate = isItem
        ? listing.pricing?.dailyRate || listing.pricing?.hourlyRate
        : listing.pricing?.baseServiceFee;

    const thumb =
        listing.images?.[0]?.url ||
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=400&q=80";

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
                <div className="w-24 h-18 bg-[#EDE8DF] border border-[#DFD9CE] shrink-0 overflow-hidden">
                    <img
                        src={thumb}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-[11px] font-semibold font-title capitalize">
                            {isItem ? "ITEM RENTAL" : "SERVICE"}
                        </span>
                        <PublicationStatusBadge status={listing.publicationStatus} />
                    </div>

                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        {listing.title}
                    </h3>

                    <p className="text-xs text-[#616E6C]">
                        {listing.city} — Rate:{" "}
                        <span className="font-semibold text-[#1F2928]">
                            {formatCurrency(primaryRate, listing.pricing?.currency)}
                        </span>
                        {isItem &&
                            ` — Stock: ${listing.itemDetails?.availableStockQuantity ?? 1}/${
                                listing.itemDetails?.totalStockQuantity ?? 1
                            }`}
                    </p>
                </div>
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[#DFD9CE]">
                <Link
                    href={`/listings/${listing.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#EDE8DF] text-xs font-medium text-[#1F2928]"
                >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                </Link>

                <Link
                    href={`/provider/listings/${listing.id}/edit`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#EDE8DF] text-xs font-medium text-[#1F2928]"
                >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                </Link>

                {listing.publicationStatus === "DRAFT" && (
                    <button
                        type="button"
                        onClick={() => onPublishDraft(listing.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                    >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Publish</span>
                    </button>
                )}

                {listing.publicationStatus !== "ARCHIVED" && (
                    <button
                        type="button"
                        onClick={() => onRequestDeleteOrPause(listing)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#FADBD8]/50 text-xs font-medium text-[#A62B2B]"
                    >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Pause / Unlist</span>
                    </button>
                )}
            </div>
        </div>
    );
}

export default ProviderListingRow;

