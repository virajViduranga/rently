"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { LISTING_TYPES, SRI_LANKA_HUB_LOCATIONS } from "@/lib/constants";
import { AttributeDynamicFilter } from "./AttributeDynamicFilter";

const RADIUS_VALUES = [5, 10, 15, 25, 50];

export function SearchFilterBar({
    filters,
    categories = [],
    activeCategorySchema = [],
    hideCategorySelect = false,
    onUpdateFilters,
    onResetAll
}) {
    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleAttributeChange = (key, value) => {
        const nextAttrs = { ...(filters.customAttributes || {}), [key]: value };
        onUpdateFilters({ customAttributes: nextAttrs, page: 0 });
    };

    const handleResetAttributes = () => {
        onUpdateFilters({ customAttributes: {}, page: 0 });
    };

    const filteredCategories = categories.filter(
        (c) =>
            !filters.listingType ||
            c.categoryType === filters.listingType ||
            c.categoryType === "BOTH"
    );

    return (
        <div className="bg-[#FAF8F5] border-b border-[#DFD9CE]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
                {/* Primary Filter Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* 1. Item vs Service Rectangular Switcher */}
                    <div className="inline-grid grid-cols-2 bg-[#EDE8DF] p-0.5 rounded-md border border-[#DFD9CE] shrink-0">
                        <button
                            type="button"
                            onClick={() =>
                                onUpdateFilters({
                                    listingType: LISTING_TYPES.ITEM,
                                    categoryId: "",
                                    page: 0
                                })
                            }
                            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${filters.listingType === LISTING_TYPES.ITEM
                                ? "bg-[#134E4A] text-[#F7F4EF]"
                                : "text-[#616E6C] hover:text-[#1F2928]"
                                }`}
                        >
                            Rent Items
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                onUpdateFilters({
                                    listingType: LISTING_TYPES.SERVICE,
                                    categoryId: "",
                                    page: 0
                                })
                            }
                            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${filters.listingType === LISTING_TYPES.SERVICE
                                ? "bg-[#D97724] text-[#FAF8F5]"
                                : "text-[#616E6C] hover:text-[#1F2928]"
                                }`}
                        >
                            Hire Services
                        </button>
                    </div>

                    {/* 2. Keyword Search Input */}
                    <div className="relative flex-1 min-w-[210px]">
                        <Search className="w-4 h-4 text-[#616E6C] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={filters.keyword || ""}
                            onChange={(e) =>
                                onUpdateFilters({ keyword: e.target.value, page: 0 })
                            }
                            placeholder={
                                filters.listingType === LISTING_TYPES.SERVICE
                                    ? "Search electrician, tree cutting, house painting..."
                                    : "Search drill, pressure washer, camera, ladder..."
                            }
                            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] rounded-md text-[#1F2928] placeholder:text-[#616E6C] focus:outline-none focus:border-[#134E4A]"
                        />
                    </div>

                    {/* 3. Category Dropdown (Hidden on /categories/[slug]) */}
                    {!hideCategorySelect && (
                        <select
                            aria-label="Filter by Category"
                            value={filters.categoryId || ""}
                            onChange={(e) =>
                                onUpdateFilters({
                                    categoryId: e.target.value,
                                    customAttributes: {},
                                    page: 0
                                })
                            }
                            className="bg-[#F7F4EF] border border-[#DFD9CE] rounded-md px-3 py-1.5 text-xs font-medium text-[#1F2928] focus:outline-none"
                        >
                            <option value="">All Categories</option>
                            {filteredCategories.map((cat) => (
                                <option key={cat.id || cat.slug} value={cat.id || cat.slug}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    )}

                    {/* 4. City / Area Selector */}
                    <select
                        aria-label="Select City"
                        value={filters.city || "Mirigama"}
                        onChange={(e) => {
                            const hub = SRI_LANKA_HUB_LOCATIONS.find(
                                (loc) => loc.city === e.target.value
                            );
                            if (hub) {
                                onUpdateFilters({
                                    city: hub.city,
                                    lat: hub.lat,
                                    lng: hub.lng,
                                    page: 0
                                });
                            }
                        }}
                        className="bg-[#F7F4EF] border border-[#DFD9CE] rounded-md px-3 py-1.5 text-xs font-medium text-[#1F2928] focus:outline-none"
                    >
                        {SRI_LANKA_HUB_LOCATIONS.map((loc) => (
                            <option key={loc.city} value={loc.city}>
                                {loc.city}
                            </option>
                        ))}
                    </select>

                    {/* 5. Distance Radius Selector */}
                    <select
                        aria-label="Search Radius"
                        value={filters.radiusKm || 15}
                        onChange={(e) =>
                            onUpdateFilters({ radiusKm: Number(e.target.value), page: 0 })
                        }
                        className="bg-[#F7F4EF] border border-[#DFD9CE] rounded-md px-2.5 py-1.5 text-xs font-medium text-[#1F2928] focus:outline-none"
                    >
                        {RADIUS_VALUES.map((km) => (
                            <option key={km} value={km}>
                                Within {km} km
                            </option>
                        ))}
                    </select>

                    {/* 6. More Filters Toggle Button */}
                    <button
                        type="button"
                        onClick={() => setShowAdvanced((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${showAdvanced
                            ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
                            : "bg-[#EDE8DF] text-[#1F2928] border-[#DFD9CE] hover:bg-[#DFD9CE]"
                            }`}
                    >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Price & Rating</span>
                    </button>

                    {/* 7. Reset Button */}
                    <button
                        type="button"
                        onClick={onResetAll}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#616E6C] hover:text-[#1F2928] transition-colors"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                    </button>
                </div>

                {/* Collapsible Secondary Row: Price Range, Minimum Rating & Instant Book */}
                {showAdvanced && (
                    <div className="pt-3 border-t border-[#DFD9CE] flex flex-wrap items-center gap-5">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-[#616E6C]">Price Range (LKR)</span>
                            <input
                                type="number"
                                min="0"
                                placeholder="Min"
                                value={filters.minPrice || ""}
                                onChange={(e) =>
                                    onUpdateFilters({ minPrice: e.target.value, page: 0 })
                                }
                                className="w-24 bg-[#F7F4EF] border border-[#DFD9CE] rounded px-2.5 py-1 text-xs text-[#1F2928] focus:outline-none"
                            />
                            <span className="text-xs text-[#616E6C]">to</span>
                            <input
                                type="number"
                                min="0"
                                placeholder="Max"
                                value={filters.maxPrice || ""}
                                onChange={(e) =>
                                    onUpdateFilters({ maxPrice: e.target.value, page: 0 })
                                }
                                className="w-24 bg-[#F7F4EF] border border-[#DFD9CE] rounded px-2.5 py-1 text-xs text-[#1F2928] focus:outline-none"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-xs text-[#616E6C]">Minimum Rating</span>
                            <select
                                value={filters.minRating || ""}
                                onChange={(e) =>
                                    onUpdateFilters({ minRating: e.target.value, page: 0 })
                                }
                                className="bg-[#F7F4EF] border border-[#DFD9CE] rounded px-2.5 py-1 text-xs font-medium text-[#1F2928] focus:outline-none"
                            >
                                <option value="">Any Rating</option>
                                <option value="4.5">4.5 and above</option>
                                <option value="4.0">4.0 and above</option>
                            </select>
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1F2928] cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={Boolean(filters.instantBookOnly)}
                                onChange={(e) =>
                                    onUpdateFilters({ instantBookOnly: e.target.checked, page: 0 })
                                }
                                className="w-3.5 h-3.5 rounded border-[#DFD9CE] accent-[#134E4A]"
                            />
                            <span>Instant Booking Available</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Category-Specific Dynamic Attribute Filter Strip */}
            <AttributeDynamicFilter
                attributeSchema={activeCategorySchema}
                selectedAttributes={filters.customAttributes || {}}
                onAttributeChange={handleAttributeChange}
                onResetAttributes={handleResetAttributes}
            />
        </div>
    );
}
