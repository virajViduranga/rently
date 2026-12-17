"use client";

import React, { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PublicDiscoveryLayout } from "@/components/layouts/PublicDiscoveryLayout";
import { CategoryBreadcrumb } from "@/components/category/CategoryBreadcrumb";
import { PolicyRuleBanner } from "@/components/category/PolicyRuleBanner";
import { SearchFilterBar } from "@/components/search/SearchFilterBar";
import { SortDropdown } from "@/components/search/SortDropdown";
import { PaginationControls } from "@/components/search/PaginationControls";
import { EmptySearchBroadcastPrompt } from "@/components/search/EmptySearchBroadcastPrompt";
import { ListingCard } from "@/components/common/ListingCard";
import { listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { useDebounce } from "@/hooks/useDebounce";
import {
    SEARCH_FALLBACK_CATEGORIES,
    SEARCH_FALLBACK_LISTINGS
} from "@/app/search/page";

function CategoryLandingPageContent() {
    const params = useParams();
    const slug = params?.slug || "tools-and-hardware";

    // Fetch category metadata by slug
    const { data: fetchedCategory } = useQuery({
        queryKey: queryKeys.categoryBySlug(slug),
        queryFn: () => listingsApi.getCategoryBySlug(slug)
    });

    const category =
        fetchedCategory ||
        SEARCH_FALLBACK_CATEGORIES.find((c) => c.slug === slug) ||
        SEARCH_FALLBACK_CATEGORIES[0];

    const defaultListingType =
        category.categoryType === "SERVICE" ? "SERVICE" : "ITEM";

    const [filters, setFilters] = useState({
        keyword: "",
        listingType: defaultListingType,
        categoryId: category.id || category.slug,
        city: "Mirigama",
        lat: 7.2458,
        lng: 80.1264,
        radiusKm: 25,
        minPrice: "",
        maxPrice: "",
        minRating: "",
        instantBookOnly: false,
        customAttributes: {},
        sortBy: "NEWEST",
        page: 0,
        size: 12
    });

    const debouncedKeyword = useDebounce(filters.keyword, 350);

    const handleUpdateFilters = (partial) => {
        setFilters((prev) => ({ ...prev, ...partial }));
    };

    const { data: backendListings, isLoading } = useQuery({
        queryKey: queryKeys.listingsSearch({
            ...filters,
            categoryId: category.id || slug,
            keyword: debouncedKeyword
        }),
        queryFn: ({ signal }) =>
            listingsApi.searchListings(
                {
                    listingType: defaultListingType,
                    categoryId: category.id,
                    keyword: debouncedKeyword || undefined,
                    city: filters.city,
                    lat: filters.lat,
                    lng: filters.lng,
                    radiusKm: filters.radiusKm,
                    minPrice: filters.minPrice || undefined,
                    maxPrice: filters.maxPrice || undefined,
                    minRating: filters.minRating || undefined,
                    sortBy: filters.sortBy,
                    page: filters.page,
                    size: Math.min(filters.size, 50)
                },
                signal
            )
    });

    const categoryListings =
        backendListings && backendListings.length > 0
            ? backendListings
            : SEARCH_FALLBACK_LISTINGS.filter(
                (item) =>
                    item.categorySlug === slug || item.categoryId === category.id
            );

    return (
        <PublicDiscoveryLayout
            activeListingType={defaultListingType}
            locationState={{ city: filters.city, radiusKm: filters.radiusKm }}
        >
            {/* Category Header & Policy Rules */}
            <section className="bg-[#FAF8F5] border-b border-[#DFD9CE]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
                    <CategoryBreadcrumb category={category} />

                    <div className="space-y-2 max-w-3xl">
                        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1F2928] font-title capitalize">
                            {category.name}
                        </h1>
                        {category.description && (
                            <p className="text-xs sm:text-sm text-[#616E6C] leading-relaxed">
                                {category.description}
                            </p>
                        )}
                    </div>

                    <PolicyRuleBanner
                        policyRules={category.policyRules}
                        categoryType={defaultListingType}
                    />
                </div>
            </section>

            {/* Pre-Scoped Filter Bar + Dynamic Attribute Schema Filters */}
            <SearchFilterBar
                filters={{ ...filters, listingType: defaultListingType }}
                categories={SEARCH_FALLBACK_CATEGORIES}
                activeCategorySchema={category.attributeSchema || []}
                hideCategorySelect={true}
                onUpdateFilters={handleUpdateFilters}
                onResetAll={() =>
                    setFilters((prev) => ({
                        ...prev,
                        keyword: "",
                        minPrice: "",
                        maxPrice: "",
                        minRating: "",
                        instantBookOnly: false,
                        customAttributes: {},
                        page: 0
                    }))
                }
            />

            {/* Category Listings Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between gap-4 mb-6">
                    <p className="text-xs sm:text-sm text-[#616E6C]">
                        {categoryListings.length}{" "}
                        {categoryListings.length === 1 ? "listing" : "listings"} available in{" "}
                        <span className="font-semibold text-[#1F2928]">{category.name}</span>
                    </p>

                    <SortDropdown
                        value={filters.sortBy}
                        onChange={(sortBy) => handleUpdateFilters({ sortBy, page: 0 })}
                    />
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((n) => (
                            <div
                                key={n}
                                className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] overflow-hidden animate-pulse"
                            >
                                <div className="aspect-[4/3] bg-[#EDE8DF]" />
                                <div className="p-4 space-y-3">
                                    <div className="h-3 w-1/3 bg-[#EDE8DF] rounded" />
                                    <div className="h-4 w-3/4 bg-[#EDE8DF] rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : categoryListings.length === 0 ? (
                    <EmptySearchBroadcastPrompt
                        city={filters.city}
                        radiusKm={filters.radiusKm}
                        listingType={defaultListingType}
                        categoryId={category.id}
                        lat={filters.lat}
                        lng={filters.lng}
                        onExpandRadius={(newRadius) =>
                            handleUpdateFilters({ radiusKm: newRadius, page: 0 })
                        }
                    />
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {categoryListings.map((listing) => (
                                <ListingCard key={listing.id} listing={listing} />
                            ))}
                        </div>

                        <PaginationControls
                            currentPage={filters.page}
                            pageSize={filters.size}
                            currentItemCount={categoryListings.length}
                            onPageChange={(page) => handleUpdateFilters({ page })}
                            onPageSizeChange={(size) =>
                                handleUpdateFilters({ size: Math.min(size, 50), page: 0 })
                            }
                        />
                    </>
                )}
            </section>
        </PublicDiscoveryLayout>
    );
}

export default function CategoryLandingPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-8 max-w-md w-full mx-4 animate-pulse space-y-4">
                        <div className="h-4 w-1/3 bg-[#EDE8DF] rounded" />
                        <div className="h-6 w-2/3 bg-[#EDE8DF] rounded" />
                        <div className="h-20 w-full bg-[#EDE8DF] rounded" />
                    </div>
                </div>
            }
        >
            <CategoryLandingPageContent />
        </Suspense>
    );
}