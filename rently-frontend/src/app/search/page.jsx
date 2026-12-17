"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Map, List } from "lucide-react";
import { PublicDiscoveryLayout } from "@/components/layouts/PublicDiscoveryLayout";
import { SearchFilterBar } from "@/components/search/SearchFilterBar";
import { SortDropdown } from "@/components/search/SortDropdown";
import { InteractiveGeoMap } from "@/components/search/InteractiveGeoMap";
import { PaginationControls } from "@/components/search/PaginationControls";
import { EmptySearchBroadcastPrompt } from "@/components/search/EmptySearchBroadcastPrompt";
import { ListingCard } from "@/components/common/ListingCard";
import { listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { useDebounce } from "@/hooks/useDebounce";
import { LISTING_TYPES, SRI_LANKA_HUB_LOCATIONS } from "@/lib/constants";

// Realistic fallback dataset so `/search` works offline or before backend seeding
export const SEARCH_FALLBACK_CATEGORIES = [
    {
        id: "cat-1",
        name: "Power Tools & Hardware",
        slug: "tools-and-hardware",
        categoryType: "ITEM",
        description: "Drills, pressure washers, angle grinders, ladders, and workshop equipment.",
        policyRules: {
            minKycTierForProvider: "TIER_2_NIC_SELFIE",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 60
        },
        attributeSchema: [
            { key: "powerSource", label: "Power Source", inputType: "SELECT" },
            { key: "voltage", label: "Voltage", inputType: "NUMBER", unit: "V" }
        ]
    },
    {
        id: "cat-2",
        name: "Cameras, Projectors & Electronics",
        slug: "cameras-and-electronics",
        categoryType: "ITEM",
        description: "Full-frame mirrorless cameras, lenses, projectors, and audio gear.",
        policyRules: {
            minKycTierForProvider: "TIER_2_NIC_SELFIE",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 90
        },
        attributeSchema: [
            { key: "includesMemoryCard", label: "Includes SD Card", inputType: "BOOLEAN" }
        ]
    },
    {
        id: "cat-3",
        name: "Party, Event & Camping Gear",
        slug: "event-and-camping-gear",
        categoryType: "ITEM",
        description: "Outdoor tents, canopies, folding chairs, and event lighting.",
        policyRules: {
            minKycTierForProvider: "TIER_1_PHONE_EMAIL",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 120
        },
        attributeSchema: [
            { key: "capacityPersons", label: "Capacity", inputType: "NUMBER", unit: "pax" }
        ]
    },
    {
        id: "cat-4",
        name: "Electrical & Appliance Repair",
        slug: "electrical-and-appliance-repair",
        categoryType: "SERVICE",
        description: "NVQ certified domestic wiring, distribution boards, and appliance fault repairs.",
        policyRules: {
            minKycTierForProvider: "TIER_2_NIC_SELFIE",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 30
        },
        attributeSchema: [
            { key: "nvqCertified", label: "NVQ Certified", inputType: "BOOLEAN" },
            { key: "emergencySameDay", label: "Same-Day Callout", inputType: "BOOLEAN" }
        ]
    },
    {
        id: "cat-5",
        name: "Painting & Home Renovation",
        slug: "painting-and-renovation",
        categoryType: "SERVICE",
        description: "Interior and exterior house painting, wall putty, and damp waterproofing.",
        policyRules: {
            minKycTierForProvider: "TIER_2_NIC_SELFIE",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 60
        },
        attributeSchema: [
            { key: "includesScaffolding", label: "Brings Own Ladders", inputType: "BOOLEAN" }
        ]
    },
    {
        id: "cat-6",
        name: "Tree Cutting & Garden Maintenance",
        slug: "tree-cutting-and-gardening",
        categoryType: "SERVICE",
        description: "Rope-rigged hazardous branch removal, chainsaw cutting, and yard clearing.",
        policyRules: {
            minKycTierForProvider: "TIER_2_NIC_SELFIE",
            requiresMandatoryConditionPhotos: true,
            defaultTurnaroundBufferMinutes: 60
        },
        attributeSchema: [
            { key: "includesDebrisHaul", label: "Includes Debris Clearing", inputType: "BOOLEAN" }
        ]
    }
];

export const SEARCH_FALLBACK_LISTINGS = [
    {
        id: "seed-item-1",
        listingType: "ITEM",
        categoryId: "cat-1",
        categorySlug: "tools-and-hardware",
        title: "Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)",
        publicAreaLabel: "Mirigama Town",
        city: "Mirigama",
        district: "Gampaha",
        approximateLatitude: 7.247,
        approximateLongitude: 80.128,
        instantBookingEnabled: true,
        customAttributes: { powerSource: "Cordless Battery", voltage: 18 },
        images: [
            {
                url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", dailyRate: 1800, hourlyRate: 400, securityDepositAmount: 8000 },
        reviewSummary: { averageRating: 4.9, totalReviews: 14 }
    },
    {
        id: "seed-item-2",
        listingType: "ITEM",
        categoryId: "cat-1",
        categorySlug: "tools-and-hardware",
        title: "Karcher K4 Full Control High-Pressure Washer (130 Bar)",
        publicAreaLabel: "Nugegoda Junction",
        city: "Nugegoda",
        district: "Colombo",
        approximateLatitude: 6.8729,
        approximateLongitude: 79.8897,
        instantBookingEnabled: true,
        customAttributes: { powerSource: "Corded Electric", voltage: 230 },
        images: [
            {
                url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", dailyRate: 2800, hourlyRate: 650, securityDepositAmount: 15000 },
        reviewSummary: { averageRating: 4.8, totalReviews: 29 }
    },
    {
        id: "seed-item-3",
        listingType: "ITEM",
        categoryId: "cat-2",
        categorySlug: "cameras-and-electronics",
        title: "Sony Alpha A7 IV Full-Frame Camera + 24-70mm f/2.8 Lens Kit",
        publicAreaLabel: "Gampaha Town",
        city: "Gampaha",
        district: "Gampaha",
        approximateLatitude: 7.0897,
        approximateLongitude: 79.9951,
        instantBookingEnabled: false,
        customAttributes: { includesMemoryCard: true },
        images: [
            {
                url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", dailyRate: 6500, securityDepositAmount: 35000 },
        reviewSummary: { averageRating: 5.0, totalReviews: 19 }
    },
    {
        id: "seed-svc-1",
        listingType: "SERVICE",
        categoryId: "cat-4",
        categorySlug: "electrical-and-appliance-repair",
        title: "NVQ Certified Electrician — Distribution Board, Wiring & Fault Repair",
        publicAreaLabel: "Mirigama & Gampaha",
        city: "Mirigama",
        district: "Gampaha",
        approximateLatitude: 7.246,
        approximateLongitude: 80.127,
        instantBookingEnabled: true,
        customAttributes: { nvqCertified: true, emergencySameDay: true },
        images: [
            {
                url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", pricingModel: "HYBRID_VISIT_PLUS_QUOTE", baseServiceFee: 1500 },
        serviceDetails: { tradeCertifications: ["NVQ Level 4 Electrician (NAITA)"] },
        reviewSummary: { averageRating: 4.9, totalReviews: 31 }
    },
    {
        id: "seed-svc-2",
        listingType: "SERVICE",
        categoryId: "cat-6",
        categorySlug: "tree-cutting-and-gardening",
        title: "Safe Tree Cutting, Hazardous Branch Trimming & Chainsaw Rigging",
        publicAreaLabel: "Mirigama / Veyangoda",
        city: "Mirigama",
        district: "Gampaha",
        approximateLatitude: 7.244,
        approximateLongitude: 80.125,
        instantBookingEnabled: false,
        customAttributes: { includesDebrisHaul: true },
        images: [
            {
                url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", pricingModel: "CUSTOM_QUOTE_REQUIRED", baseServiceFee: 3500 },
        serviceDetails: { tradeCertifications: ["Rope-Access Rigging Specialist"] },
        reviewSummary: { averageRating: 4.8, totalReviews: 17 }
    },
    {
        id: "seed-svc-3",
        listingType: "SERVICE",
        categoryId: "cat-5",
        categorySlug: "painting-and-renovation",
        title: "Professional Room & House Painting Crew (Wall Putty, Primer & 2 Coats)",
        publicAreaLabel: "Nugegoda & Colombo",
        city: "Nugegoda",
        district: "Colombo",
        approximateLatitude: 6.8729,
        approximateLongitude: 79.8897,
        instantBookingEnabled: false,
        customAttributes: { includesScaffolding: true },
        images: [
            {
                url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
                isPrimary: true
            }
        ],
        pricing: { currency: "LKR", pricingModel: "PER_UNIT_RATE", baseServiceFee: 8500 },
        serviceDetails: { tradeCertifications: ["CIDA Registered Renovation Contractor"] },
        reviewSummary: { averageRating: 4.9, totalReviews: 44 }
    }
];

const INITIAL_FILTERS = {
    keyword: "",
    listingType: LISTING_TYPES.ITEM,
    categoryId: "",
    city: "Mirigama",
    lat: 7.2458,
    lng: 80.1264,
    radiusKm: 15,
    minPrice: "",
    maxPrice: "",
    minRating: "",
    instantBookOnly: false,
    customAttributes: {},
    sortBy: "NEWEST",
    page: 0,
    size: 12
};

export default function UnifiedSearchPage() {
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [mobileViewMode, setMobileViewMode] = useState("LIST"); // "LIST" or "MAP"
    const [hoveredListingId, setHoveredListingId] = useState(null);

    const debouncedKeyword = useDebounce(filters.keyword, 350);

    const handleUpdateFilters = (partial) => {
        setFilters((prev) => ({ ...prev, ...partial }));
    };

    // Fetch Categories
    const { data: categories = SEARCH_FALLBACK_CATEGORIES } = useQuery({
        queryKey: queryKeys.categories("ALL"),
        queryFn: () => listingsApi.getCategories(),
        staleTime: 30 * 60 * 1000
    });

    const activeCategoryObj = categories.find(
        (c) => c.id === filters.categoryId || c.slug === filters.categoryId
    );

    // Fetch Filtered Listings (enforcing size <= 50)
    const queryParams = {
        keyword: debouncedKeyword || undefined,
        listingType: filters.listingType,
        categoryId: filters.categoryId || undefined,
        city: filters.city || undefined,
        lat: filters.lat,
        lng: filters.lng,
        radiusKm: filters.radiusKm,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        minRating: filters.minRating || undefined,
        sortBy: filters.sortBy,
        page: filters.page,
        size: Math.min(filters.size, 50)
    };

    const { data: backendListings, isLoading } = useQuery({
        queryKey: queryKeys.listingsSearch(queryParams),
        queryFn: ({ signal }) => listingsApi.searchListings(queryParams, signal)
    });

    // Apply client-side fallback filtering when offline so the page is always interactive
    const listings =
        backendListings && backendListings.length > 0
            ? backendListings
            : SEARCH_FALLBACK_LISTINGS.filter((item) => {
                if (filters.listingType && item.listingType !== filters.listingType) return false;
                if (
                    filters.categoryId &&
                    item.categoryId !== filters.categoryId &&
                    item.categorySlug !== filters.categoryId
                ) {
                    return false;
                }
                if (
                    debouncedKeyword &&
                    !item.title.toLowerCase().includes(debouncedKeyword.toLowerCase())
                ) {
                    return false;
                }
                const rate = item.pricing?.dailyRate || item.pricing?.baseServiceFee || 0;
                if (filters.minPrice && rate < Number(filters.minPrice)) return false;
                if (filters.maxPrice && rate > Number(filters.maxPrice)) return false;
                if (
                    filters.minRating &&
                    (item.reviewSummary?.averageRating || 0) < Number(filters.minRating)
                ) {
                    return false;
                }
                if (filters.instantBookOnly && !item.instantBookingEnabled) return false;
                return true;
            });

    const mapMarkers = listings.map((l) => ({
        listingId: l.id,
        listingType: l.listingType,
        title: l.title,
        primaryRate: l.pricing?.dailyRate || l.pricing?.baseServiceFee || 0,
        rateUnit: l.listingType === LISTING_TYPES.ITEM ? "DAY" : "SERVICE",
        latitude: l.approximateLatitude || filters.lat,
        longitude: l.approximateLongitude || filters.lng,
        averageRating: l.reviewSummary?.averageRating || 0
    }));

    return (
        <PublicDiscoveryLayout
            activeListingType={filters.listingType}
            onListingTypeChange={(t) => handleUpdateFilters({ listingType: t, page: 0 })}
            locationState={{ city: filters.city, radiusKm: filters.radiusKm }}
        >
            {/* Top Filter & Dynamic Specification Bar */}
            <SearchFilterBar
                filters={filters}
                categories={categories.length > 0 ? categories : SEARCH_FALLBACK_CATEGORIES}
                activeCategorySchema={activeCategoryObj?.attributeSchema || []}
                onUpdateFilters={handleUpdateFilters}
                onResetAll={() => setFilters(INITIAL_FILTERS)}
            />

            {/* Main Split-View Container: Left 60% Grid / Right 40% Map on Desktop */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Subheader: Result Count, Mobile List/Map Toggle & Sort Dropdown */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div>
                        <h1 className="text-lg sm:text-xl font-semibold text-[#1F2928]">
                            {filters.listingType === LISTING_TYPES.ITEM
                                ? "Equipment & Tools for Rent"
                                : "Local Service Professionals"}
                        </h1>
                        <p className="text-xs text-[#616E6C] mt-0.5">
                            Showing {listings.length}{" "}
                            {listings.length === 1 ? "result" : "results"} within{" "}
                            {filters.radiusKm} km of {filters.city}
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {/* Mobile List / Map View Switcher */}
                        <div className="lg:hidden inline-grid grid-cols-2 bg-[#EDE8DF] p-0.5 rounded-md border border-[#DFD9CE]">
                            <button
                                type="button"
                                onClick={() => setMobileViewMode("LIST")}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${mobileViewMode === "LIST"
                                        ? "bg-[#FAF8F5] text-[#1F2928]"
                                        : "text-[#616E6C]"
                                    }`}
                            >
                                <List className="w-3.5 h-3.5" />
                                <span>List</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMobileViewMode("MAP")}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium ${mobileViewMode === "MAP"
                                        ? "bg-[#FAF8F5] text-[#1F2928]"
                                        : "text-[#616E6C]"
                                    }`}
                            >
                                <Map className="w-3.5 h-3.5" />
                                <span>Map</span>
                            </button>
                        </div>

                        <SortDropdown
                            value={filters.sortBy}
                            onChange={(sortBy) => handleUpdateFilters({ sortBy, page: 0 })}
                        />
                    </div>
                </div>

                {/* 60% / 40% Split Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left 60% (7 Columns on 12-col grid): Listing Card Grid + Pagination */}
                    <div
                        className={`lg:col-span-7 ${mobileViewMode === "MAP" ? "hidden lg:block" : "block"
                            }`}
                    >
                        {isLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {[1, 2, 3, 4].map((n) => (
                                    <div
                                        key={n}
                                        className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] overflow-hidden animate-pulse"
                                    >
                                        <div className="aspect-[4/3] bg-[#EDE8DF]" />
                                        <div className="p-4 space-y-3">
                                            <div className="h-3 w-1/3 bg-[#EDE8DF] rounded" />
                                            <div className="h-4 w-3/4 bg-[#EDE8DF] rounded" />
                                            <div className="h-3 w-1/2 bg-[#EDE8DF] rounded" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : listings.length === 0 ? (
                            <EmptySearchBroadcastPrompt
                                city={filters.city}
                                radiusKm={filters.radiusKm}
                                listingType={filters.listingType}
                                categoryId={filters.categoryId}
                                lat={filters.lat}
                                lng={filters.lng}
                                onExpandRadius={(newRadius) =>
                                    handleUpdateFilters({ radiusKm: newRadius, page: 0 })
                                }
                            />
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    {listings.map((item) => (
                                        <div
                                            key={item.id}
                                            onMouseEnter={() => setHoveredListingId(item.id)}
                                            onMouseLeave={() => setHoveredListingId(null)}
                                        >
                                            <ListingCard listing={item} />
                                        </div>
                                    ))}
                                </div>

                                <PaginationControls
                                    currentPage={filters.page}
                                    pageSize={filters.size}
                                    currentItemCount={listings.length}
                                    onPageChange={(page) => handleUpdateFilters({ page })}
                                    onPageSizeChange={(size) =>
                                        handleUpdateFilters({ size: Math.min(size, 50), page: 0 })
                                    }
                                />
                            </>
                        )}
                    </div>

                    {/* Right 40% (5 Columns on 12-col grid): Sticky Interactive Geo Map */}
                    <div
                        className={`lg:col-span-5 lg:sticky lg:top-20 h-[520px] lg:h-[calc(100vh-110px)] ${mobileViewMode === "LIST" ? "hidden lg:block" : "block"
                            }`}
                    >
                        <InteractiveGeoMap
                            center={{
                                city: filters.city,
                                lat: filters.lat,
                                lng: filters.lng
                            }}
                            radiusKm={filters.radiusKm}
                            markers={mapMarkers}
                            highlightedListingId={hoveredListingId}
                            onSelectMarker={(id) => setHoveredListingId(id)}
                        />
                    </div>
                </div>
            </div>
        </PublicDiscoveryLayout>
    );
}