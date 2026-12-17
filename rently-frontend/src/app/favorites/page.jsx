"use client";

import React, { useState, Suspense } from "react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ListingCard } from "@/components/common/ListingCard";
import { EmptyStateCard } from "@/components/common/EmptyStateCard";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { SEARCH_FALLBACK_LISTINGS } from "@/app/search/page";

function SavedFavoritesContent() {
    const [savedItems, setSavedItems] = useState(() =>
        SEARCH_FALLBACK_LISTINGS.slice(0, 3)
    );

    const handleRemoveFavorite = async (listingId) => {
        setSavedItems((prev) => prev.filter((item) => item.id !== listingId));
        try {
            await engagementAndAdminApi.removeFavorite(listingId);
        } catch {
            // Ignored in offline demo
        }
    };

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            Saved Equipment & Services
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Quickly access tools and local professionals you bookmarked for upcoming tasks.
                        </p>
                    </div>

                    {savedItems.length === 0 ? (
                        <EmptyStateCard
                            title="Your saved list is empty"
                            description="Bookmark power tools, cameras, or local trade services while browsing to compare and book them later."
                            actionLabel="Explore Nearby Listings"
                            actionHref="/search"
                        />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {savedItems.map((listing) => (
                                <ListingCard
                                    key={listing.id}
                                    listing={listing}
                                    isFavorited={true}
                                    onToggleFavorite={handleRemoveFavorite}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function SavedFavoritesPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <SavedFavoritesContent />
        </Suspense>
    );
}

