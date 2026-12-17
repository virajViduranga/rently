"use client";

import React from "react";
import Link from "next/link";
import { Star, Heart } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { LISTING_TYPES } from "@/lib/constants";

export function ListingCard({ listing, isFavorited = false, onToggleFavorite }) {
    const isItem = listing.listingType === LISTING_TYPES.ITEM;
    const primaryImage =
        listing.images?.find((img) => img.isPrimary)?.url ||
        listing.images?.[0]?.url ||
        "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80";

    const primaryRate = isItem
        ? listing.pricing?.dailyRate || listing.pricing?.hourlyRate
        : listing.pricing?.baseServiceFee || listing.pricing?.perUnitRate;

    const rateLabel = isItem
        ? listing.pricing?.dailyRate
            ? "per day"
            : "per hour"
        : listing.pricing?.pricingModel === "CUSTOM_QUOTE_REQUIRED"
            ? "starting estimate"
            : "base visit fee";

    const rating = listing.reviewSummary?.averageRating || 0;
    const reviewCount = listing.reviewSummary?.totalReviews || 0;

    return (
        <div className="group flex flex-col rounded-lg overflow-hidden bg-[#FAF8F5] border border-[#DFD9CE] transition-colors hover:border-[#1F2928]/40">
            {/* 4:3 Photograph Container */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE8DF]">
                <Link href={`/listings/${listing.id}`} className="block w-full h-full">
                    <img
                        src={primaryImage}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                </Link>

                {/* Single Restrained Status Tag (Top Left — Rectangular, Moderate Radius) */}
                <div className="absolute top-3 left-3">
                    <span
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold tracking-wide ${isItem
                                ? "bg-[#134E4A] text-[#F7F4EF]"
                                : "bg-[#D97724] text-[#FAF8F5]"
                            }`}
                    >
                        {isItem ? "ITEM RENTAL" : "SERVICE"}
                    </span>
                </div>

                {/* Circular Bookmark Control (Top Right) */}
                {onToggleFavorite && (
                    <button
                        type="button"
                        onClick={() => onToggleFavorite(listing.id)}
                        aria-label="Save listing"
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FAF8F5]/90 text-[#1F2928] flex items-center justify-center hover:bg-[#FAF8F5] transition-colors"
                    >
                        <Heart
                            className={`w-4 h-4 ${isFavorited ? "fill-[#D97724] text-[#D97724]" : "text-[#1F2928]"
                                }`}
                        />
                    </button>
                )}
            </div>

            {/* Card Body — Structured Hierarchy without Middle Dots */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                    {/* Row 1: Separate City/Area and Rating Alignment */}
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#616E6C] truncate">
                            {listing.publicAreaLabel || listing.city}, {listing.district}
                        </span>

                        {reviewCount > 0 && (
                            <div className="flex items-center gap-1 shrink-0">
                                <Star className="w-3.5 h-3.5 fill-[#D97724] text-[#D97724]" />
                                <span className="text-xs font-semibold text-[#1F2928]">
                                    {rating.toFixed(1)}
                                </span>
                                <span className="text-xs text-[#616E6C]">({reviewCount})</span>
                            </div>
                        )}
                    </div>

                    {/* Row 2: Listing Title */}
                    <Link
                        href={`/listings/${listing.id}`}
                        className="block text-sm font-semibold text-[#1F2928] group-hover:text-[#134E4A] line-clamp-2 leading-snug font-title capitalize"
                    >
                        {listing.title}
                    </Link>

                    {/* Row 3: Supporting Spec Line (Deposit for Items, Mode/Scope for Services) */}
                    <p className="text-xs text-[#616E6C]">
                        {isItem
                            ? `Refundable deposit: ${formatCurrency(
                                listing.pricing?.securityDepositAmount || 0,
                                listing.pricing?.currency
                            )}`
                            : listing.serviceDetails?.tradeCertifications?.[0] ||
                            "On-site verified service provider"}
                    </p>
                </div>

                {/* Footer Row: Price & Action Link */}
                <div className="pt-3 border-t border-[#DFD9CE] flex items-end justify-between gap-2">
                    <div>
                        <span className="block text-[11px] text-[#616E6C]">{rateLabel}</span>
                        <span className="text-base font-semibold text-[#1F2928]">
                            {formatCurrency(primaryRate, listing.pricing?.currency)}
                        </span>
                    </div>

                    <Link
                        href={`/listings/${listing.id}`}
                        className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#EDE8DF] text-[#1F2928] group-hover:bg-[#134E4A] group-hover:text-[#F7F4EF] transition-colors"
                    >
                        {isItem
                            ? listing.instantBookingEnabled
                                ? "Instant Book"
                                : "View Dates"
                            : "Request Quote"}
                    </Link>
                </div>
            </div>
        </div>
    );
}