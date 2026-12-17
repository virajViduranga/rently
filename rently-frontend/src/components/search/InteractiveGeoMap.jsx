"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, ArrowUpRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { LISTING_TYPES } from "@/lib/constants";

export function InteractiveGeoMap({
    center = { city: "Mirigama", lat: 7.2458, lng: 80.1264 },
    radiusKm = 15,
    markers = [],
    highlightedListingId,
    onSelectMarker
}) {
    const [selectedPin, setSelectedPin] = useState(null);

    const activePin =
        selectedPin ||
        markers.find((m) => m.listingId === highlightedListingId) ||
        markers[0] ||
        null;

    // Projects lat/lng offsets relative to the selected town hub into a clean 100x100 viewport
    const projectPoint = (lat, lng, index) => {
        const latSpan = Math.max(0.08, (radiusKm / 111) * 2.2);
        const lngSpan = Math.max(0.08, (radiusKm / 111) * 2.2);
        const rawX = 50 + ((lng - center.lng) / lngSpan) * 70;
        const rawY = 50 - ((lat - center.lat) / latSpan) * 70;

        // Deterministic spread if two listings share the exact town center coordinate
        const offsetAngle = (index * 137.5 * Math.PI) / 180;
        const spreadX = rawX + Math.cos(offsetAngle) * 7;
        const spreadY = rawY + Math.sin(offsetAngle) * 7;

        return {
            x: Math.min(86, Math.max(14, spreadX)),
            y: Math.min(82, Math.max(16, spreadY))
        };
    };

    return (
        <div className="h-full min-h-[460px] flex flex-col rounded-lg overflow-hidden bg-[#EDE8DF] border border-[#DFD9CE] relative">
            {/* Top Map Status Bar */}
            <div className="bg-[#FAF8F5] border-b border-[#DFD9CE] px-4 py-2.5 flex items-center justify-between gap-2 z-10">
                <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#134E4A]" />
                    <span className="text-xs font-semibold text-[#1F2928]">
                        {center.city} Coverage Area ({radiusKm} km)
                    </span>
                </div>
                <span className="text-xs text-[#616E6C]">
                    {markers.length} {markers.length === 1 ? "listing" : "listings"} mapped
                </span>
            </div>

            {/* Interactive Cartographic Canvas */}
            <div className="relative flex-1 bg-[#E6E0D4] overflow-hidden select-none">
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="w-full h-full"
                >
                    {/* Subtle Topographic Grid & Regional Roads */}
                    <g stroke="#D6CFC2" strokeWidth="0.25">
                        <line x1="0" y1="20" x2="100" y2="20" />
                        <line x1="0" y1="40" x2="100" y2="40" />
                        <line x1="0" y1="60" x2="100" y2="60" />
                        <line x1="0" y1="80" x2="100" y2="80" />
                        <line x1="20" y1="0" x2="20" y2="100" />
                        <line x1="40" y1="0" x2="40" y2="100" />
                        <line x1="60" y1="0" x2="60" y2="100" />
                        <line x1="80" y1="0" x2="80" y2="100" />
                    </g>

                    {/* Stylized Arterial Road Network */}
                    <path
                        d="M 5 85 Q 35 60 50 50 T 95 18"
                        fill="none"
                        stroke="#FAF8F5"
                        strokeWidth="1.2"
                    />
                    <path
                        d="M 15 15 Q 45 42 50 50 T 88 85"
                        fill="none"
                        stroke="#FAF8F5"
                        strokeWidth="0.9"
                    />

                    {/* Search Radius Coverage Ring */}
                    <circle
                        cx="50"
                        cy="50"
                        r="36"
                        fill="#134E4A"
                        fillOpacity="0.06"
                        stroke="#134E4A"
                        strokeWidth="0.4"
                        strokeDasharray="1.5 1.5"
                    />

                    {/* Center Town Hub Anchor */}
                    <circle cx="50" cy="50" r="1.4" fill="#134E4A" />
                </svg>

                {/* Price Marker Pins (`MapMarkerDto`) */}
                {markers.map((marker, idx) => {
                    const pos = projectPoint(marker.latitude, marker.longitude, idx);
                    const isSelected = activePin?.listingId === marker.listingId;
                    const isItem = marker.listingType === LISTING_TYPES.ITEM;

                    return (
                        <button
                            key={marker.listingId}
                            type="button"
                            onClick={() => {
                                setSelectedPin(marker);
                                if (onSelectMarker) onSelectMarker(marker.listingId);
                            }}
                            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                            className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded text-xs font-semibold shadow-sm transition-transform ${isSelected
                                    ? "scale-110 z-20 bg-[#1F2928] text-[#FAF8F5]"
                                    : isItem
                                        ? "z-10 bg-[#134E4A] text-[#F7F4EF] hover:scale-105"
                                        : "z-10 bg-[#D97724] text-[#FAF8F5] hover:scale-105"
                                }`}
                        >
                            {formatCurrency(marker.primaryRate, "LKR")}
                        </button>
                    );
                })}

                {/* Privacy Notice Footer Inside Map */}
                <div className="absolute bottom-3 left-3 right-3 pointer-events-none flex justify-between items-end">
                    <span className="px-2.5 py-1 rounded bg-[#FAF8F5]/90 border border-[#DFD9CE] text-[11px] text-[#616E6C]">
                        Exact street address unlocks after booking confirmation
                    </span>
                </div>
            </div>

            {/* Selected Pin Preview Card at Bottom of Map */}
            {activePin && (
                <div className="bg-[#FAF8F5] border-t border-[#DFD9CE] p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                        <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${activePin.listingType === LISTING_TYPES.ITEM
                                    ? "bg-[#134E4A] text-[#F7F4EF]"
                                    : "bg-[#D97724] text-[#FAF8F5]"
                                }`}
                        >
                            {activePin.listingType === LISTING_TYPES.ITEM ? "Item Rental" : "Service"}
                        </span>
                        <h4 className="text-sm font-semibold text-[#1F2928] truncate">
                            {activePin.title}
                        </h4>
                        <p className="text-xs text-[#616E6C]">
                            {formatCurrency(activePin.primaryRate, "LKR")}{" "}
                            {activePin.rateUnit === "DAY" ? "per day" : "base fee"}
                        </p>
                    </div>

                    <Link
                        href={`/listings/${activePin.listingId}`}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C] text-xs font-semibold shrink-0 transition-colors"
                    >
                        <span>View</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            )}
        </div>
    );
}